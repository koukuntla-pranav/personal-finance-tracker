package com.example.finance_tracker.exception;

import java.util.HashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
public class GlobalExceptionHandler {

  @ExceptionHandler(ResponseStatusException.class)
  public ResponseEntity<Map<String, String>> handleResponseStatus(
    ResponseStatusException exception
  ) {
    HttpStatus status = HttpStatus.resolve(
      exception.getStatusCode().value()
    );

    Map<String, String> body = new HashMap<>();
    body.put("error", exception.getReason());
    body.put("status", status == null ? "error" : status.name());
    return ResponseEntity
      .status(exception.getStatusCode())
      .body(body);
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<Map<String, String>> handleValidation(
    MethodArgumentNotValidException exception
  ) {
    String message = exception
      .getBindingResult()
      .getFieldErrors()
      .stream()
      .findFirst()
      .map(error ->
        error.getField() + ": " + error.getDefaultMessage()
      )
      .orElse("Invalid request");

    Map<String, String> body = new HashMap<>();
    body.put("error", message);
    body.put("status", HttpStatus.BAD_REQUEST.name());
    return ResponseEntity.badRequest().body(body);
  }
}
