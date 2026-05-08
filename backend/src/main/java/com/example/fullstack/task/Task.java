package com.example.fullstack.task;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.LocalDate;

@Entity
@Table(name = "tasks")
public class Task {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private boolean completed;

    @Column(name = "task_date", nullable = false)
    private LocalDate taskDate;

    protected Task() {
    }

    public Task(String title) {
        this(title, LocalDate.now());
    }

    public Task(String title, LocalDate taskDate) {
        this.title = title;
        this.taskDate = taskDate;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public boolean isCompleted() {
        return completed;
    }

    public LocalDate getTaskDate() {
        return taskDate;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public void setCompleted(boolean completed) {
        this.completed = completed;
    }

    @PrePersist
    void assignDefaultDate() {
        if (taskDate == null) {
            taskDate = LocalDate.now();
        }
    }

    public void toggleCompleted() {
        this.completed = !this.completed;
    }
}