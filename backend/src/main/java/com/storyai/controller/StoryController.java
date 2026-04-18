package com.storyai.controller;

import com.storyai.model.Story;
import com.storyai.repository.StoryRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import jakarta.servlet.http.HttpServletRequest;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.*;

@RestController
@RequestMapping("/api/stories")
@CrossOrigin(origins = "*")
public class StoryController {

    private final StoryRepository storyRepository;

    public StoryController(StoryRepository storyRepository) {
        this.storyRepository = storyRepository;
        
        // Ensure directories exist
        createDir("uploads/scripts");
        createDir("uploads/images");
        createDir("uploads/audio");
    }

    private void createDir(String pathStr) {
        File dir = new File(pathStr);
        if (!dir.exists()) {
            dir.mkdirs();
        }
    }

    @GetMapping
    public ResponseEntity<List<Story>> getStories(HttpServletRequest request) {
        String userEmail = (String) request.getAttribute("userEmail");
        if (userEmail != null) {
            return ResponseEntity.ok(storyRepository.findByUserEmailOrderByCreatedAtDesc(userEmail));
        }
        return ResponseEntity.ok(storyRepository.findAllByOrderByCreatedAtDesc());
    }

    @PostMapping("/save")
    public ResponseEntity<?> saveStory(
            @RequestParam("title") String title,
            @RequestParam("type") String type, // "full_story", "standalone_image", "standalone_bgm"
            @RequestParam(value = "scriptText", required = false) String scriptText,
            @RequestParam(value = "script", required = false) MultipartFile script,
            @RequestParam(value = "images", required = false) List<MultipartFile> images,
            @RequestParam(value = "bgm", required = false) MultipartFile bgm,
            HttpServletRequest request
    ) {
        try {
            Story story = new Story();
            story.setTitle(title);
            story.setType(type);
            story.setScriptText(scriptText);
            story.setCreatedAt(new Date());

            String userEmail = (String) request.getAttribute("userEmail");
            if (userEmail != null) {
                story.setUserEmail(userEmail);
            }

            long timestamp = System.currentTimeMillis();

            if (script != null && !script.isEmpty()) {
                String filename = timestamp + "_" + script.getOriginalFilename();
                Path path = Paths.get("uploads/scripts/" + filename);
                Files.copy(script.getInputStream(), path, StandardCopyOption.REPLACE_EXISTING);
                story.setScriptPath("/uploads/scripts/" + filename);
            }

            if (images != null && !images.isEmpty()) {
                List<String> imagePaths = new ArrayList<>();
                for (int i = 0; i < images.size(); i++) {
                    MultipartFile img = images.get(i);
                    if (img != null && !img.isEmpty()) {
                        String filename = timestamp + "_" + i + "_" + img.getOriginalFilename();
                        Path path = Paths.get("uploads/images/" + filename);
                        Files.copy(img.getInputStream(), path, StandardCopyOption.REPLACE_EXISTING);
                        imagePaths.add("/uploads/images/" + filename);
                    }
                }
                story.setImagePaths(imagePaths);
            }

            if (bgm != null && !bgm.isEmpty()) {
                String filename = timestamp + "_" + bgm.getOriginalFilename();
                Path path = Paths.get("uploads/audio/" + filename);
                Files.copy(bgm.getInputStream(), path, StandardCopyOption.REPLACE_EXISTING);
                story.setBgmPath("/uploads/audio/" + filename);
            }

            storyRepository.save(story);
            return ResponseEntity.ok(story);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Failed to save story: " + e.getMessage());
        }
    }
}
