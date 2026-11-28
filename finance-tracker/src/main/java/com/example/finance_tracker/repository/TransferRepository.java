package com.example.finance_tracker.repository;

import com.example.finance_tracker.entity.Transfer;
import java.math.BigDecimal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface TransferRepository extends JpaRepository<Transfer, Long> {

  @Query("""
    SELECT COALESCE(SUM(t.amount), 0)
    FROM Transfer t
    WHERE t.sourceAccount.id = :accountId
    """)
  BigDecimal getTotalTransferredOutByAccountId(Long accountId);

  @Query("""
    SELECT COALESCE(SUM(t.amount), 0)
    FROM Transfer t
    WHERE t.destinationAccount.id = :accountId
    """)
  BigDecimal getTotalTransferredInByAccountId(Long accountId);
}
