package com.example.finance_tracker.controller;

import org.springframework.format.annotation.DateTimeFormat;
import com.example.finance_tracker.dto.CreateTransactionRequest;
import org.springframework.web.bind.annotation.RequestParam;
import com.example.finance_tracker.entity.Transaction;
import com.example.finance_tracker.service.TransactionService;
import jakarta.validation.Valid;

import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

  private final TransactionService transactionService;

  public TransactionController(TransactionService transactionService) {
    this.transactionService = transactionService;
  }

  // Add a new transaction
  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public Transaction createTransaction(
    @Valid @RequestBody CreateTransactionRequest request
  ) {
    return transactionService.createTransaction(request);
  }


  @PutMapping("/{id}")
  public Transaction updateTransaction(
    @PathVariable Long id,
    @Valid @RequestBody CreateTransactionRequest request
  ) {
    return transactionService.updateTransaction(id, request);
  }

 

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void deleteTransaction(@PathVariable Long id) {
    transactionService.deleteTransaction(id);
  }


 @GetMapping
public List<Transaction> getAllTransactions(
        @RequestParam(required = false) String transactionType,
        @RequestParam(required = false) String category,
        @RequestParam(required = false)
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
        LocalDate startDate,
        @RequestParam(required = false)
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
        LocalDate endDate) {

    return transactionService.filterTransactions(
            transactionType,
            category,
            startDate,
            endDate
    );
}
}
