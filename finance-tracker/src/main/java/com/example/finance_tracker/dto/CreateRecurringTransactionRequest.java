package com.example.finance_tracker.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.time.LocalDate;

public class CreateRecurringTransactionRequest {
  @NotBlank private String name;
  @NotNull @Positive private BigDecimal amount;
  @NotBlank private String transactionType;
  @NotBlank private String category;
  private String merchant;
  @NotBlank private String paymentMethod;
  @NotNull private Long accountId;
  @NotBlank private String frequency;
  @NotNull private LocalDate nextDueDate;
  private boolean active = true;
  private String notes;

  public String getName() { return name; }
  public void setName(String name) { this.name = name; }
  public BigDecimal getAmount() { return amount; }
  public void setAmount(BigDecimal amount) { this.amount = amount; }
  public String getTransactionType() { return transactionType; }
  public void setTransactionType(String transactionType) { this.transactionType = transactionType; }
  public String getCategory() { return category; }
  public void setCategory(String category) { this.category = category; }
  public String getMerchant() { return merchant; }
  public void setMerchant(String merchant) { this.merchant = merchant; }
  public String getPaymentMethod() { return paymentMethod; }
  public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
  public Long getAccountId() { return accountId; }
  public void setAccountId(Long accountId) { this.accountId = accountId; }
  public String getFrequency() { return frequency; }
  public void setFrequency(String frequency) { this.frequency = frequency; }
  public LocalDate getNextDueDate() { return nextDueDate; }
  public void setNextDueDate(LocalDate nextDueDate) { this.nextDueDate = nextDueDate; }
  public boolean isActive() { return active; }
  public void setActive(boolean active) { this.active = active; }
  public String getNotes() { return notes; }
  public void setNotes(String notes) { this.notes = notes; }
}
