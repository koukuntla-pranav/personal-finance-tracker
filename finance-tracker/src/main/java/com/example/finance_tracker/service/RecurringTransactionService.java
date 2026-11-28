package com.example.finance_tracker.service;

import com.example.finance_tracker.dto.CreateRecurringTransactionRequest;
import com.example.finance_tracker.dto.CreateTransactionRequest;
import com.example.finance_tracker.entity.Account;
import com.example.finance_tracker.entity.RecurringTransaction;
import com.example.finance_tracker.entity.Transaction;
import com.example.finance_tracker.repository.AccountRepository;
import com.example.finance_tracker.repository.RecurringTransactionRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class RecurringTransactionService {

  private final RecurringTransactionRepository repository;
  private final AccountRepository accountRepository;
  private final TransactionService transactionService;

  public RecurringTransactionService(
    RecurringTransactionRepository repository,
    AccountRepository accountRepository,
    TransactionService transactionService
  ) {
    this.repository = repository;
    this.accountRepository = accountRepository;
    this.transactionService = transactionService;
  }

  public List<RecurringTransaction> getAll() {
    return repository.findAllByOrderByNextDueDateAsc();
  }

  public RecurringTransaction create(CreateRecurringTransactionRequest request) {
    RecurringTransaction recurring = new RecurringTransaction();
    applyRequest(recurring, request);
    return repository.save(recurring);
  }

  public RecurringTransaction update(
    Long id,
    CreateRecurringTransactionRequest request
  ) {
    RecurringTransaction recurring = find(id);
    applyRequest(recurring, request);
    return repository.save(recurring);
  }

  public void delete(Long id) {
    repository.delete(find(id));
  }

  public Transaction recordNow(Long id) {
    RecurringTransaction recurring = find(id);
    if (!recurring.isActive()) {
      throw new ResponseStatusException(
        HttpStatus.BAD_REQUEST,
        "Recurring transaction is paused"
      );
    }

    CreateTransactionRequest transactionRequest = new CreateTransactionRequest();
    transactionRequest.setAmount(recurring.getAmount());
    transactionRequest.setTransactionType(recurring.getTransactionType());
    transactionRequest.setCategory(recurring.getCategory());
    transactionRequest.setMerchant(recurring.getMerchant());
    transactionRequest.setPaymentMethod(recurring.getPaymentMethod());
    transactionRequest.setTransactionDate(recurring.getNextDueDate());
    transactionRequest.setNotes(recurring.getNotes());
    transactionRequest.setAccountId(recurring.getAccount().getId());

    Transaction transaction = transactionService.createTransaction(
      transactionRequest
    );
    recurring.setNextDueDate(
      calculateNextDate(recurring.getNextDueDate(), recurring.getFrequency())
    );
    repository.save(recurring);
    return transaction;
  }

  private RecurringTransaction find(Long id) {
    return repository
      .findById(id)
      .orElseThrow(() ->
        new ResponseStatusException(
          HttpStatus.NOT_FOUND,
          "Recurring transaction not found"
        )
      );
  }

  private void applyRequest(
    RecurringTransaction recurring,
    CreateRecurringTransactionRequest request
  ) {
    Account account = accountRepository
      .findById(request.getAccountId())
      .orElseThrow(() ->
        new ResponseStatusException(HttpStatus.NOT_FOUND, "Account not found")
      );

    String frequency = normalizeFrequency(request.getFrequency());
    String type = request.getTransactionType();
    if (!"Expense".equalsIgnoreCase(type) && !"Income".equalsIgnoreCase(type)) {
      throw new ResponseStatusException(
        HttpStatus.BAD_REQUEST,
        "Transaction type must be Income or Expense"
      );
    }
    if (
      "Credit Card".equalsIgnoreCase(account.getAccountType()) &&
      !"Expense".equalsIgnoreCase(type)
    ) {
      throw new ResponseStatusException(
        HttpStatus.BAD_REQUEST,
        "Credit card recurring items must be expenses"
      );
    }

    recurring.setName(request.getName().trim());
    recurring.setAmount(request.getAmount());
    recurring.setTransactionType(
      "Income".equalsIgnoreCase(type) ? "Income" : "Expense"
    );
    recurring.setCategory(request.getCategory().trim());
    recurring.setMerchant(request.getMerchant());
    recurring.setPaymentMethod(request.getPaymentMethod());
    recurring.setAccount(account);
    recurring.setFrequency(frequency);
    recurring.setNextDueDate(request.getNextDueDate());
    recurring.setActive(request.isActive());
    recurring.setNotes(request.getNotes());
  }

  private String normalizeFrequency(String frequency) {
    String normalized = frequency == null ? "" : frequency.trim();
    if (
      !"Daily".equalsIgnoreCase(normalized) &&
      !"Weekly".equalsIgnoreCase(normalized) &&
      !"Monthly".equalsIgnoreCase(normalized) &&
      !"Yearly".equalsIgnoreCase(normalized)
    ) {
      throw new ResponseStatusException(
        HttpStatus.BAD_REQUEST,
        "Frequency must be Daily, Weekly, Monthly, or Yearly"
      );
    }
    return normalized.substring(0, 1).toUpperCase() +
      normalized.substring(1).toLowerCase();
  }

  private LocalDate calculateNextDate(
    LocalDate currentDate,
    String frequency
  ) {
    return switch (frequency) {
      case "Daily" -> currentDate.plusDays(1);
      case "Weekly" -> currentDate.plusWeeks(1);
      case "Monthly" -> currentDate.plusMonths(1);
      case "Yearly" -> currentDate.plusYears(1);
      default -> throw new ResponseStatusException(
        HttpStatus.BAD_REQUEST,
        "Invalid recurring frequency"
      );
    };
  }
}
