package com.example.fullstack.task;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(
    originPatterns = {"http://localhost:*", "http://127.0.0.1:*"},
    allowedHeaders = "*",
    methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PATCH, RequestMethod.DELETE, RequestMethod.OPTIONS}
)
public class TaskController {
    private final TaskRepository taskRepository;

    public TaskController(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    @GetMapping
    public List<Task> listTasks(@RequestParam(required = false) LocalDate date) {
        if (date == null) {
            return taskRepository.findAll();
        }

        return taskRepository.findByTaskDateOrderByIdDesc(date);
    }

    @GetMapping("/summary")
    public DailyProductivitySummary getDailySummary(@RequestParam LocalDate date) {
        long totalTasks = taskRepository.countByTaskDate(date);
        long completedTasks = taskRepository.countByTaskDateAndCompletedTrue(date);
        long pendingTasks = totalTasks - completedTasks;
        double completionRate = totalTasks == 0 ? 0.0 : (completedTasks * 100.0) / totalTasks;

        return new DailyProductivitySummary(date, totalTasks, completedTasks, pendingTasks, completionRate);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Task createTask(@RequestBody CreateTaskRequest request) {
        if (request.title() == null || request.title().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Task title is required");
        }

        LocalDate taskDate = request.taskDate() == null ? LocalDate.now() : request.taskDate();
        Task task = new Task(request.title().trim(), taskDate);
        return taskRepository.save(task);
    }

    @PatchMapping("/{id}/toggle")
    public Task toggleTask(@PathVariable Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));

        task.toggleCompleted();
        return taskRepository.save(task);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTask(@PathVariable Long id) {
        if (!taskRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found");
        }

        taskRepository.deleteById(id);
    }

    public record CreateTaskRequest(String title, LocalDate taskDate) {
    }

    public record DailyProductivitySummary(
            LocalDate date,
            long totalTasks,
            long completedTasks,
            long pendingTasks,
            double completionRate
    ) {
    }
}