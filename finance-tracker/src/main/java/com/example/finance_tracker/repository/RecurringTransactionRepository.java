package com.example.finance_tracker.repository;

import com.example.finance_tracker.entity.RecurringTransaction;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RecurringTransactionRepository
  extends JpaRepository<RecurringTransaction, Long> {
  List<RecurringTransaction> findAllByOrderByNextDueDateAsc();
}
