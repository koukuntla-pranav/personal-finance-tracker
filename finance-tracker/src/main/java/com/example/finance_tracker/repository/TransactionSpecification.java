package com.example.finance_tracker.repository;

import com.example.finance_tracker.entity.Transaction;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;

public class TransactionSpecification {

    public static Specification<Transaction> filterTransactions(
            String transactionType,
            String category,
            LocalDate startDate,
            LocalDate endDate) {

        return (root, query, criteriaBuilder) -> {

            var predicate = criteriaBuilder.conjunction();

            // Filter by transaction type
            if (transactionType != null && !transactionType.isBlank()) {
                predicate = criteriaBuilder.and(
                        predicate,
                        criteriaBuilder.equal(
                                criteriaBuilder.lower(root.<String>get("transactionType")),
                                transactionType.toLowerCase()
                        )
                );
            }

            // Filter by category
            if (category != null && !category.isBlank()) {
                predicate = criteriaBuilder.and(
                        predicate,
                        criteriaBuilder.equal(
                                criteriaBuilder.lower(root.<String>get("category")),
                                category.toLowerCase()
                        )
                );
            }

            // Filter by start date
            if (startDate != null) {
                predicate = criteriaBuilder.and(
                        predicate,
                        criteriaBuilder.greaterThanOrEqualTo(
                                root.<LocalDate>get("transactionDate"), startDate
                        )
                );
            }

            // Filter by end date
            if (endDate != null) {
                predicate = criteriaBuilder.and(
                        predicate,
                        criteriaBuilder.lessThanOrEqualTo(
                                root.<LocalDate>get("transactionDate"), endDate
                        )
                );
            }

            query.orderBy(
                    criteriaBuilder.desc(root.get("transactionDate"))
            );

            return predicate;
        };
    }
}