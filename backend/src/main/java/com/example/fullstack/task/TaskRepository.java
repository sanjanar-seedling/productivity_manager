package com.example.fullstack.task;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {
	List<Task> findByTaskDateOrderByIdDesc(LocalDate taskDate);

	long countByTaskDate(LocalDate taskDate);

	long countByTaskDateAndCompletedTrue(LocalDate taskDate);
}