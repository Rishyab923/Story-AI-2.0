package com.storyai.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import java.util.Map;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api")
public class RevenueController {

    @PostMapping("/predict-revenue")
    public Object predictRevenue(@RequestBody Map<String, Object> payload) {
        String url = "http://localhost:5000/predict-revenue";
        RestTemplate restTemplate = new RestTemplate();
        return restTemplate.postForObject(url, payload, Object.class);
    }

    @PostMapping("/predict-popularity")
    public Object predictPopularity(@RequestBody Map<String, Object> payload) {
        String url = "http://localhost:5000/predict-popularity";
        RestTemplate restTemplate = new RestTemplate();
        return restTemplate.postForObject(url, payload, Object.class);
    }
}
