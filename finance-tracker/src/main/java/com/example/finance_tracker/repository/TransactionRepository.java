package com.example.finance_tracker.repository;

import com.example.finance_tracker.entity.Transaction;
import java.math.BigDecimal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

public interface TransactionRepository
  extends
    JpaRepository<Transaction, Long>, JpaSpecificationExecutor<Transaction> {
  @Query(
    """
    SELECT COALESCE(SUM(t.amount), 0)
    FROM Transaction t
    WHERE t.account.id = :accountId
    AND LOWER(t.transactionType) = 'income'
    """
  )
  BigDecimal getTotalIncomeByAccountId(Long accountId);

  @Query(
    """
    SELECT COALESCE(SUM(t.amount), 0)
    FROM Transaction t
    WHERE t.account.id = :accountId
    AND LOWER(t.transactionType) = 'expense'
    """
  )
  BigDecimal getTotalExpenseByAccountId(Long accountId);
}
