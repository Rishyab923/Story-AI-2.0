package com.storyai.controller;

import com.storyai.service.ScriptService;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class ScriptController {

        private final RestTemplate restTemplate = new RestTemplate();
        private final ScriptService scriptService;

        public ScriptController(ScriptService scriptService) {
                this.scriptService = scriptService;
        }

        // --------------------------------------------------
        // GENERATE SCRIPT
        // --------------------------------------------------

        @PostMapping("/generate-script")
        public ResponseEntity<?> generateScript(
                        @RequestBody Map<String, Object> request) {

                try {

                        String input = request.get("input").toString();

                        int pageCount = request.get("pages") != null
                                        ? Integer.parseInt(request.get("pages").toString())
                                        : 8;

                        List<String> pages = scriptService.generateScript(
                                        input,
                                        pageCount);

                        return ResponseEntity.ok(
                                        Map.of("pages", pages));

                } catch (Exception e) {

                        return ResponseEntity.ok(
                                        Map.of("error", e.getMessage()));
                }
        }

        // --------------------------------------------------
        // CONTINUE STORY
        // --------------------------------------------------

        @PostMapping("/continue-story")
        public ResponseEntity<?> continueStory(
                        @RequestBody Map<String, Object> request) {

                try {

                        String story = request.get("story").toString();
                        String choice = request.get("choice").toString();

                        int remainingPages = Integer.parseInt(
                                        request.get("remainingPages").toString());

                        List<String> newPages = scriptService.continueStory(
                                        story,
                                        choice,
                                        remainingPages);

                        return ResponseEntity.ok(
                                        Map.of("pages", newPages));

                } catch (Exception e) {

                        return ResponseEntity.ok(
                                        Map.of("error", e.getMessage()));
                }
        }

        // --------------------------------------------------
        // TRANSLATE SCRIPT (NLLB)
        // --------------------------------------------------

        @PostMapping("/translate-script")
        public ResponseEntity<?> translateScript(
                        @RequestBody Map<String, Object> request) {

                try {

                        List<String> pages = (List<String>) request.get("pages");

                        String language = request.get("language").toString();

                        List<String> translated = scriptService.translateScript(
                                        pages,
                                        language);

                        return ResponseEntity.ok(
                                        Map.of("pages", translated));

                } catch (Exception e) {

                        return ResponseEntity.ok(
                                        Map.of("error", e.getMessage()));
                }
        }

        // --------------------------------------------------
        // GENERATE IMAGE
        // --------------------------------------------------

        @PostMapping("/generate-image")
        public ResponseEntity<?> generateImage(
                        @RequestBody Map<String, String> request) {

                try {

                        String prompt = request.get("prompt");

                        String encoded = URLEncoder.encode(
                                        prompt,
                                        StandardCharsets.UTF_8);

                        String imageUrlEndpoint = "https://image.pollinations.ai/prompt/"
                                        + encoded;

                        ResponseEntity<byte[]> response = restTemplate.exchange(
                                        imageUrlEndpoint,
                                        HttpMethod.GET,
                                        null,
                                        byte[].class);

                        byte[] image = response.getBody();

                        String base64 = Base64.getEncoder()
                                        .encodeToString(image);

                        String imageUrl = "data:image/jpeg;base64," + base64;

                        return ResponseEntity.ok(
                                        Map.of("imageUrl", imageUrl));

                } catch (Exception e) {

                        return ResponseEntity.ok(
                                        Map.of("error", e.getMessage()));
                }
        }
}