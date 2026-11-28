package com.example.finance_tracker.controller;

import com.example.finance_tracker.dto.CreateAccountRequest;
import com.example.finance_tracker.entity.Account;
import com.example.finance_tracker.service.AccountService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/accounts")
public class AccountController {

  private final AccountService service;

  public AccountController(AccountService service) {
    this.service = service;
  }

  // Create a new account
  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public Account createAccount(
    @Valid @RequestBody CreateAccountRequest request
  ) {
    return service.createAccount(request);
  }

  // Get all accounts
  @GetMapping
  public List<Account> getAllAccounts() {
    return service.getAllAccounts();
  }

  @GetMapping("/{id}/balance")
  public Map<String, Object> getAccountBalance(@PathVariable Long id) {
    return service.getAccountBalance(id);
  }

  @GetMapping("/summary")
  public Map<String, Object> getAccountSummary() {
    return service.getAccountSummary();
  }
}
