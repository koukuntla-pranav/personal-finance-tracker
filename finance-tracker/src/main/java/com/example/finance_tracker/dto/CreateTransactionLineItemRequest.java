package com.example.finance_tracker.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.DecimalMin;
import java.math.BigDecimal;

public class CreateTransactionLineItemRequest {

  @NotBlank
  private String name;

  @NotNull
  @Positive
  private BigDecimal quantity;

  @NotNull
  @Positive
  private BigDecimal unitPrice;

  @NotNull
  private BigDecimal discount = BigDecimal.ZERO;

  @DecimalMin(value = "0")
  private BigDecimal grams;

  private String category;

  public String getName() {
    return name;
  }

  public void setName(String name) {
    this.name = name;
  }

  public BigDecimal getQuantity() {
    return quantity;
  }

  public void setQuantity(BigDecimal quantity) {
    this.quantity = quantity;
  }

  public BigDecimal getUnitPrice() {
    return unitPrice;
  }

  public void setUnitPrice(BigDecimal unitPrice) {
    this.unitPrice = unitPrice;
  }

  public BigDecimal getDiscount() {
    return discount;
  }

  public void setDiscount(BigDecimal discount) {
    this.discount = discount;
  }

  public BigDecimal getGrams() {
    return grams;
  }

  public void setGrams(BigDecimal grams) {
    this.grams = grams;
  }

  public String getCategory() {
    return category;
  }

  public void setCategory(String category) {
    this.category = category;
  }
}
