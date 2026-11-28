package com.example.finance_tracker.service;

import com.example.finance_tracker.dto.CreateTransferRequest;
import com.example.finance_tracker.entity.Account;
import com.example.finance_tracker.entity.Transfer;
import com.example.finance_tracker.repository.AccountRepository;
import com.example.finance_tracker.repository.TransferRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TransferService {

  private final TransferRepository transferRepository;
  private final AccountRepository accountRepository;

  public TransferService(
    TransferRepository transferRepository,
    AccountRepository accountRepository
  ) {
    this.transferRepository = transferRepository;
    this.accountRepository = accountRepository;
  }

  public Transfer createTransfer(CreateTransferRequest request) {
    if (request.getSourceAccountId().equals(
      request.getDestinationAccountId()
    )) {
      throw new ResponseStatusException(
        HttpStatus.BAD_REQUEST,
        "Source and destination accounts must be different"
      );
    }

    Account source = accountRepository
      .findById(request.getSourceAccountId())
      .orElseThrow(() ->
        new ResponseStatusException(
          HttpStatus.NOT_FOUND,
          "Source account not found"
        )
      );

    Account destination = accountRepository
      .findById(request.getDestinationAccountId())
      .orElseThrow(() ->
        new ResponseStatusException(
          HttpStatus.NOT_FOUND,
          "Destination account not found"
        )
      );

    Transfer transfer = new Transfer();
    transfer.setSourceAccount(source);
    transfer.setDestinationAccount(destination);
    transfer.setAmount(request.getAmount());
    transfer.setTransferDate(request.getTransferDate());
    transfer.setNotes(request.getNotes());

    return transferRepository.save(transfer);
  }

  public List<Transfer> getAllTransfers() {
    return transferRepository.findAll();
  }
}
