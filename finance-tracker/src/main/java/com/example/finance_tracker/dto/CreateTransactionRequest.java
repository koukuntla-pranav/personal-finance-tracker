package com.example.finance_tracker.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import jakarta.validation.Valid;

public class CreateTransactionRequest {

  @NotNull
  @Positive
  private BigDecimal amount;

  @NotBlank
  private String transactionType;

  @NotBlank
  private String category;

  private String merchant;

  @NotBlank
  private String paymentMethod;

  @NotNull
  private LocalDate transactionDate;

  @NotNull
  private Long accountId;

  private String notes;

  @NotNull
  private BigDecimal discount = BigDecimal.ZERO;

  @Valid
  private List<CreateTransactionLineItemRequest> lineItems = new ArrayList<>();

  public CreateTransactionRequest() {}

  public BigDecimal getAmount() {
    return amount;
  }

  public void setAmount(BigDecimal amount) {
    this.amount = amount;
  }

  public String getTransactionType() {
    return transactionType;
  }

  public void setTransactionType(String transactionType) {
    this.transactionType = transactionType;
  }

  public String getCategory() {
    return category;
  }

  public void setCategory(String category) {
    this.category = category;
  }

  public String getMerchant() {
    return merchant;
  }

  public void setMerchant(String merchant) {
    this.merchant = merchant;
  }

  public String getPaymentMethod() {
    return paymentMethod;
  }

  public void setPaymentMethod(String paymentMethod) {
    this.paymentMethod = paymentMethod;
  }

  public LocalDate getTransactionDate() {
    return transactionDate;
  }

  public void setTransactionDate(LocalDate transactionDate) {
    this.transactionDate = transactionDate;
  }

  public String getNotes() {
    return notes;
  }

  public void setNotes(String notes) {
    this.notes = notes;
  }

  public Long getAccountId() {
    return accountId;
  }

  public void setAccountId(Long accountId) {
    this.accountId = accountId;
  }

  public BigDecimal getDiscount() {
    return discount;
  }

  public void setDiscount(BigDecimal discount) {
    this.discount = discount;
  }

  public List<CreateTransactionLineItemRequest> getLineItems() {
    return lineItems;
  }

  public void setLineItems(List<CreateTransactionLineItemRequest> lineItems) {
    this.lineItems = lineItems;
  }
}
