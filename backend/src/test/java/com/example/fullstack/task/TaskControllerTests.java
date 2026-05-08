package com.example.fullstack.task;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class TaskControllerTests {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void createsTaskForSelectedDateAndReturnsDailySummary() throws Exception {
        String date = "2099-12-31";

        mockMvc.perform(post("/api/tasks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Plan deep work\",\"taskDate\":\"" + date + "\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Plan deep work"))
                .andExpect(jsonPath("$.taskDate").value(date));

        mockMvc.perform(get("/api/tasks").param("date", date))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Plan deep work"))
                .andExpect(jsonPath("$[0].taskDate").value(date));

        mockMvc.perform(get("/api/tasks/summary").param("date", date))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.date").value(date))
                .andExpect(jsonPath("$.totalTasks").value(1))
                .andExpect(jsonPath("$.completedTasks").value(0))
                .andExpect(jsonPath("$.pendingTasks").value(1))
                .andExpect(jsonPath("$.completionRate").value(0.0));
    }
}