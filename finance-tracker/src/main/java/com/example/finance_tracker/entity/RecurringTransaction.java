package com.example.finance_tracker.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "recurring_transactions")
public class RecurringTransaction {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false)
  private String name;

  @Column(nullable = false, precision = 12, scale = 2)
  private BigDecimal amount;

  @Column(nullable = false)
  private String transactionType;

  @Column(nullable = false)
  private String category;

  private String merchant;

  @Column(nullable = false)
  private String paymentMethod;

  @ManyToOne(fetch = FetchType.EAGER)
  @JoinColumn(name = "account_id", nullable = false)
  private Account account;

  @Column(nullable = false)
  private String frequency;

  @Column(nullable = false)
  private LocalDate nextDueDate;

  @Column(nullable = false)
  private boolean active = true;

  private String notes;

  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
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
  public Account getAccount() { return account; }
  public void setAccount(Account account) { this.account = account; }
  public String getFrequency() { return frequency; }
  public void setFrequency(String frequency) { this.frequency = frequency; }
  public LocalDate getNextDueDate() { return nextDueDate; }
  public void setNextDueDate(LocalDate nextDueDate) { this.nextDueDate = nextDueDate; }
  public boolean isActive() { return active; }
  public void setActive(boolean active) { this.active = active; }
  public String getNotes() { return notes; }
  public void setNotes(String notes) { this.notes = notes; }
}
