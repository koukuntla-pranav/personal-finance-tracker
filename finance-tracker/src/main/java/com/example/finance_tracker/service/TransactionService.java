package com.example.finance_tracker.service;

import com.example.finance_tracker.dto.CreateTransactionRequest;
import com.example.finance_tracker.entity.Account;
import com.example.finance_tracker.entity.Transaction;
import com.example.finance_tracker.entity.TransactionLineItem;
import com.example.finance_tracker.dto.CreateTransactionLineItemRequest;
import com.example.finance_tracker.repository.AccountRepository;
import com.example.finance_tracker.repository.TransactionRepository;
import com.example.finance_tracker.repository.TransactionSpecification;
import java.time.LocalDate;
import java.util.List;
import java.math.BigDecimal;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TransactionService {

  private final TransactionRepository repository;
  private final AccountRepository accountRepository;

  public TransactionService(
    TransactionRepository repository,
    AccountRepository accountRepository
  ) {
    this.repository = repository;
    this.accountRepository = accountRepository;
  }

  // Create a new transaction
  public Transaction createTransaction(CreateTransactionRequest request) {
    Transaction transaction = new Transaction();

    transaction.setAmount(calculateAmount(request));
    transaction.setTransactionType(request.getTransactionType());
    transaction.setCategory(request.getCategory());
    transaction.setMerchant(request.getMerchant());
    transaction.setPaymentMethod(request.getPaymentMethod());
    transaction.setTransactionDate(request.getTransactionDate());
    transaction.setNotes(request.getNotes());
    transaction.setDiscount(normalizeDiscount(request.getDiscount()));
    replaceLineItems(transaction, request);

    Account account = accountRepository
      .findById(request.getAccountId())
      .orElseThrow(() ->
        new ResponseStatusException(HttpStatus.NOT_FOUND, "Account not found")
      );

    validateTransactionAccount(account, request.getTransactionType());
    transaction.setAccount(account);
    return repository.save(transaction);
  }

  // Retrieve all transactions
  public List<Transaction> getAllTransactions() {
    return repository.findAll();
  }

  public Transaction updateTransaction(
    Long id,
    CreateTransactionRequest request
  ) {
    Transaction transaction = repository
      .findById(id)
      .orElseThrow(() ->
        new ResponseStatusException(
          HttpStatus.NOT_FOUND,
          "Transaction not found with id: " + id
        )
      );

    transaction.setAmount(calculateAmount(request));
    transaction.setTransactionType(request.getTransactionType());
    transaction.setCategory(request.getCategory());
    transaction.setMerchant(request.getMerchant());
    transaction.setPaymentMethod(request.getPaymentMethod());
    transaction.setTransactionDate(request.getTransactionDate());
    transaction.setNotes(request.getNotes());
    transaction.setDiscount(normalizeDiscount(request.getDiscount()));
    replaceLineItems(transaction, request);

    Account account = accountRepository
      .findById(request.getAccountId())
      .orElseThrow(() ->
        new ResponseStatusException(HttpStatus.NOT_FOUND, "Account not found")
      );
    validateTransactionAccount(account, request.getTransactionType());
    transaction.setAccount(account);

    return repository.save(transaction);
  }

  public void deleteTransaction(Long id) {
    Transaction transaction = repository
      .findById(id)
      .orElseThrow(() ->
        new ResponseStatusException(
          HttpStatus.NOT_FOUND,
          "Transaction not found with id: " + id
        )
      );

    repository.delete(transaction);
  }

  public List<Transaction> filterTransactions(
    String transactionType,
    String category,
    LocalDate startDate,
    LocalDate endDate
  ) {
    if (startDate != null && endDate != null && startDate.isAfter(endDate)) {
      throw new ResponseStatusException(
        HttpStatus.BAD_REQUEST,
        "startDate must be on or before endDate"
      );
    }

    var specification = TransactionSpecification.filterTransactions(
      transactionType,
      category,
      startDate,
      endDate
    );

    return repository.findAll(specification);
  }

  private void validateTransactionAccount(
    Account account,
    String transactionType
  ) {
    if (
      "Credit Card".equalsIgnoreCase(account.getAccountType()) &&
      !"Expense".equalsIgnoreCase(transactionType)
    ) {
      throw new ResponseStatusException(
        HttpStatus.BAD_REQUEST,
        "Credit card accounts accept purchases as Expense transactions"
      );
    }
  }

  private BigDecimal calculateAmount(CreateTransactionRequest request) {
    if (request.getLineItems() == null || request.getLineItems().isEmpty()) {
      return request.getAmount();
    }

    BigDecimal lineTotal = BigDecimal.ZERO;
    for (CreateTransactionLineItemRequest item : request.getLineItems()) {
      BigDecimal quantity = item.getQuantity();
      BigDecimal unitPrice = item.getUnitPrice();
      BigDecimal lineDiscount = normalizeDiscount(item.getDiscount());

      if (quantity == null || unitPrice == null) {
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Each item needs quantity and unit price");
      }

      BigDecimal lineSubtotal = quantity.multiply(unitPrice);
      if (lineDiscount.compareTo(lineSubtotal) > 0) {
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Item discount cannot exceed line subtotal");
      }
      lineTotal = lineTotal.add(lineSubtotal.subtract(lineDiscount));
    }

    BigDecimal overallDiscount = normalizeDiscount(request.getDiscount());
    if (overallDiscount.compareTo(lineTotal) > 0) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Overall discount cannot exceed item total");
    }

    BigDecimal finalAmount = lineTotal.subtract(overallDiscount);
    if (finalAmount.compareTo(BigDecimal.ZERO) <= 0) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Transaction amount must be greater than zero");
    }
    return finalAmount;
  }

  private void replaceLineItems(
    Transaction transaction,
    CreateTransactionRequest request
  ) {
    transaction.getLineItems().clear();
    if (request.getLineItems() == null) {
      return;
    }

    for (CreateTransactionLineItemRequest itemRequest : request.getLineItems()) {
      TransactionLineItem item = new TransactionLineItem();
      item.setName(itemRequest.getName());
      item.setQuantity(itemRequest.getQuantity());
      item.setUnitPrice(itemRequest.getUnitPrice());
      item.setDiscount(normalizeDiscount(itemRequest.getDiscount()));
      item.setGrams(itemRequest.getGrams());
      item.setCategory(itemRequest.getCategory());
      item.setTransaction(transaction);
      transaction.getLineItems().add(item);
    }
  }

  private BigDecimal normalizeDiscount(BigDecimal discount) {
    if (discount == null) {
      return BigDecimal.ZERO;
    }
    if (discount.compareTo(BigDecimal.ZERO) < 0) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Discount cannot be negative");
    }
    return discount;
  }
}
