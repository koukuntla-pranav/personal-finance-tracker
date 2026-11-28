package com.example.finance_tracker.controller;

import com.example.finance_tracker.dto.CreateRecurringTransactionRequest;
import com.example.finance_tracker.entity.RecurringTransaction;
import com.example.finance_tracker.entity.Transaction;
import com.example.finance_tracker.service.RecurringTransactionService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/recurring")
public class RecurringTransactionController {

  private final RecurringTransactionService service;

  public RecurringTransactionController(
    RecurringTransactionService service
  ) {
    this.service = service;
  }

  @GetMapping
  public List<RecurringTransaction> getAll() {
    return service.getAll();
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public RecurringTransaction create(
    @Valid @RequestBody CreateRecurringTransactionRequest request
  ) {
    return service.create(request);
  }

  @PutMapping("/{id}")
  public RecurringTransaction update(
    @PathVariable Long id,
    @Valid @RequestBody CreateRecurringTransactionRequest request
  ) {
    return service.update(id, request);
  }

  @PostMapping("/{id}/record")
  @ResponseStatus(HttpStatus.CREATED)
  public Transaction recordNow(@PathVariable Long id) {
    return service.recordNow(id);
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void delete(@PathVariable Long id) {
    service.delete(id);
  }
}
