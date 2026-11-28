package com.example.finance_tracker.service;

import com.example.finance_tracker.dto.CreateAccountRequest;
import com.example.finance_tracker.entity.Account;
import com.example.finance_tracker.repository.AccountRepository;
import com.example.finance_tracker.repository.TransactionRepository;
import com.example.finance_tracker.repository.TransferRepository;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AccountService {

  private final AccountRepository repository;
  private final TransactionRepository transactionRepository;
  private final TransferRepository transferRepository;

  public AccountService(
    AccountRepository repository,
    TransactionRepository transactionRepository,
    TransferRepository transferRepository
  ) {
    this.repository = repository;
    this.transactionRepository = transactionRepository;
    this.transferRepository = transferRepository;
  }

  // Create a new account
  public Account createAccount(CreateAccountRequest request) {
    Account account = new Account();

    account.setBankName(request.getBankName());
    account.setAccountName(request.getAccountName());
    account.setAccountType(request.getAccountType());
    account.setAccountNumber(request.getAccountNumber());
    account.setOpeningBalance(request.getOpeningBalance());

    return repository.save(account);
  }

  // Get all accounts
  public List<Account> getAllAccounts() {
    return repository.findAll();
  }

  public Map<String, Object> getAccountBalance(Long accountId) {
    Account account = repository
      .findById(accountId)
      .orElseThrow(() ->
        new ResponseStatusException(HttpStatus.NOT_FOUND, "Account not found")
      );

    BigDecimal income = transactionRepository.getTotalIncomeByAccountId(
      accountId
    );

    BigDecimal expenses = transactionRepository.getTotalExpenseByAccountId(
      accountId
    );

    BigDecimal transferredIn =
      transferRepository.getTotalTransferredInByAccountId(accountId);
    BigDecimal transferredOut =
      transferRepository.getTotalTransferredOutByAccountId(accountId);
    BigDecimal currentBalance = calculateBalance(
      account,
      income,
      expenses,
      transferredIn,
      transferredOut
    );

    Map<String, Object> response = new HashMap<>();
    response.put("accountId", accountId);
    response.put("bankName", account.getBankName());
    response.put("accountName", account.getAccountName());
    response.put("openingBalance", account.getOpeningBalance());
    response.put("totalIncome", income);
    response.put("totalExpenses", expenses);
    response.put("currentBalance", currentBalance);
    response.put("transferredIn", transferredIn);
    response.put("transferredOut", transferredOut);

    return response;
  }

  public Map<String, Object> getAccountSummary() {
    List<Map<String, Object>> accountDetails = new ArrayList<>();
    List<Account> accounts = repository.findAll();

    BigDecimal totalOpeningBalance = BigDecimal.ZERO;
    BigDecimal totalIncome = BigDecimal.ZERO;
    BigDecimal totalExpenses = BigDecimal.ZERO;
    BigDecimal totalCurrentBalance = BigDecimal.ZERO;

    for (Account account : accounts) {
      Long accountId = account.getId();

      BigDecimal income = transactionRepository.getTotalIncomeByAccountId(
        accountId
      );

      BigDecimal expenses = transactionRepository.getTotalExpenseByAccountId(
        accountId
      );

      BigDecimal transferredIn =
        transferRepository.getTotalTransferredInByAccountId(accountId);
      BigDecimal transferredOut =
        transferRepository.getTotalTransferredOutByAccountId(accountId);
      BigDecimal currentBalance = calculateBalance(
        account,
        income,
        expenses,
        transferredIn,
        transferredOut
      );

      // Update combined totals
      totalOpeningBalance =
        totalOpeningBalance.add(account.getOpeningBalance());
      totalIncome = totalIncome.add(income);
      totalExpenses = totalExpenses.add(expenses);
      if ("Credit Card".equalsIgnoreCase(account.getAccountType())) {
        totalCurrentBalance = totalCurrentBalance.subtract(currentBalance);
      } else {
        totalCurrentBalance = totalCurrentBalance.add(currentBalance);
      }

      // Build individual account details
      Map<String, Object> accountInfo = new HashMap<>();

      accountInfo.put("accountId", accountId);
      accountInfo.put("bankName", account.getBankName());
      accountInfo.put("accountName", account.getAccountName());
      accountInfo.put("accountType", account.getAccountType());
      accountInfo.put("openingBalance", account.getOpeningBalance());
      accountInfo.put("totalIncome", income);
      accountInfo.put("totalExpenses", expenses);
      accountInfo.put("currentBalance", currentBalance);
      accountInfo.put("transferredIn", transferredIn);
      accountInfo.put("transferredOut", transferredOut);

      accountDetails.add(accountInfo);
    }

    // Build final response
    Map<String, Object> response = new HashMap<>();

    response.put("totalAccounts", accounts.size());
    response.put("totalOpeningBalance", totalOpeningBalance);
    response.put("totalIncome", totalIncome);
    response.put("totalExpenses", totalExpenses);
    response.put("totalCurrentBalance", totalCurrentBalance);
    response.put("accounts", accountDetails);

    return response;
  }

  private BigDecimal calculateBalance(
    Account account,
    BigDecimal income,
    BigDecimal expenses,
    BigDecimal transferredIn,
    BigDecimal transferredOut
  ) {
    if ("Credit Card".equalsIgnoreCase(account.getAccountType())) {
      return account
        .getOpeningBalance()
        .add(expenses)
        .subtract(income)
        .subtract(transferredIn)
        .add(transferredOut);
    }

    return account
      .getOpeningBalance()
      .add(income)
      .subtract(expenses)
      .add(transferredIn)
      .subtract(transferredOut);
  }
}
