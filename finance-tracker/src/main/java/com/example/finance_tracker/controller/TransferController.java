package com.example.finance_tracker.controller;

import com.example.finance_tracker.dto.CreateTransferRequest;
import com.example.finance_tracker.entity.Transfer;
import com.example.finance_tracker.service.TransferService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/transfers")
public class TransferController {

  private final TransferService transferService;

  public TransferController(TransferService transferService) {
    this.transferService = transferService;
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public Transfer createTransfer(
    @Valid @RequestBody CreateTransferRequest request
  ) {
    return transferService.createTransfer(request);
  }

  @GetMapping
  public List<Transfer> getAllTransfers() {
    return transferService.getAllTransfers();
  }
}
