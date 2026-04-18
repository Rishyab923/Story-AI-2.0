package com.storyai.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
public class ScriptService {

    private String API_KEY;
    private final String URL = "https://api.groq.com/openai/v1/chat/completions";

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper mapper = new ObjectMapper();

    public ScriptService(@Value("${groq.api.key:}") String propApiKey) {
        API_KEY = System.getenv("GROQ_API_KEY");
        if (API_KEY == null || API_KEY.isEmpty()) {
            API_KEY = propApiKey;
        }
        if (API_KEY == null || API_KEY.isEmpty()) {
            API_KEY = "YOUR_API_KEY";
        }
    }

    // --------------------------------------------------
    // GENERATE FULL SCRIPT
    // --------------------------------------------------

    public List<String> generateScript(String input, int pageCount) throws Exception {

        List<String> pages = new ArrayList<>();
        String previousContext = "";

        for (int i = 1; i <= pageCount; i++) {
            boolean valid = false;
            String cleanedPage = "";
            int attempts = 0;

            while (!valid && attempts < 3) {
                String prompt;
                if (i == 1) {
                    prompt = "You are a cinematic story writer.\n\n" +
                            "Generate Page 1 of a story.\n\n" +
                            "REQUIREMENTS:\n" +
                            "* Must contain at least 280–350 words\n" +
                            "* Must be detailed with descriptions and dialogues\n" +
                            "* Do NOT shorten content\n" +
                            "* After each page, generate 3 meaningful, story-based choices.\n\n" +
                            "Each choice must:\n" +
                            "* Be a complete sentence\n" +
                            "* Be specific to the story context\n" +
                            "* Continue or influence the storyline\n" +
                            "* NOT be generic placeholders\n\n" +
                            "Original Story Concept:\n" + input + "\n\n" +
                            "FORMAT STRICTLY as follows:\n\n" +
                            "[280–350 words of detailed story content]\n\n" +
                            "Choices:\n" +
                            "1. [Full meaningful choice sentence]\n" +
                            "2. [Full meaningful choice sentence]\n" +
                            "3. [Full meaningful choice sentence]\n\n" +
                            "IMPORTANT:\n" +
                            "* Do NOT output 'Option A', 'Option B', or similar placeholders\n" +
                            "* Each choice must be unique and descriptive";
                } else {
                    prompt = "You are a cinematic story writer.\n\n" +
                            "Generate Page " + i + " of a story.\n\n" +
                            "REQUIREMENTS:\n" +
                            "* Must contain at least 280–350 words\n" +
                            "* Must be detailed with descriptions and dialogues\n" +
                            "* Must continue logically from previous page\n" +
                            "* Do NOT shorten content\n" +
                            "* After each page, generate 3 meaningful, story-based choices.\n\n" +
                            "Each choice must:\n" +
                            "* Be a complete sentence\n" +
                            "* Be specific to the story context\n" +
                            "* Continue or influence the storyline\n" +
                            "* NOT be generic placeholders\n\n" +
                            "Original Story Concept:\n" + input + "\n\n" +
                            "Previous context (last part of previous page):\n" + previousContext + "\n\n" +
                            "FORMAT STRICTLY as follows:\n\n" +
                            "[280–350 words of detailed story content]\n\n" +
                            "Choices:\n" +
                            "1. [Full meaningful choice sentence]\n" +
                            "2. [Full meaningful choice sentence]\n" +
                            "3. [Full meaningful choice sentence]\n\n" +
                            "IMPORTANT:\n" +
                            "* Do NOT output 'Option A', 'Option B', or similar placeholders\n" +
                            "* Each choice must be unique and descriptive";
                }

                String result = callGroq(prompt, 1500);
                cleanedPage = result.replaceAll("\\*\\*Page\\s*\\d+\\*\\*", "").trim();
                
                int wordCount = cleanedPage.split("\\s+").length;
                if (wordCount >= 280) {
                    valid = true;
                }
                attempts++;
                
                if (!valid && attempts < 3) {
                    Thread.sleep(1500); // Backoff before retry
                }
            }

            pages.add(cleanedPage);

            // Extract context for the next page, removing Choices block
            String storyOnly = cleanedPage.replaceAll("Choices:[\\s\\S]*", "").trim();
            String[] paragraphs = storyOnly.split("\n\n");
            if (paragraphs.length >= 2) {
                previousContext = paragraphs[paragraphs.length - 2] + "\n\n" + paragraphs[paragraphs.length - 1];
            } else {
                previousContext = storyOnly;
            }
            
            // Add a small delay between successful page generations to avoid API limits
            if (i < pageCount) {
                Thread.sleep(1500);
            }
        }

        return pages;
    }

    // --------------------------------------------------
    // CONTINUE STORY
    // --------------------------------------------------

    public List<String> continueStory(
            String story,
            String choice,
            int remainingPages) throws Exception {

        List<String> pages = new ArrayList<>();
        String previousContext = story; 

        // Try to get just the last part of the story if it's very long
        String[] storyParas = story.split("\n\n");
        if (storyParas.length >= 3) {
            previousContext = storyParas[storyParas.length - 3] + "\n\n" + storyParas[storyParas.length - 2] + "\n\n" + storyParas[storyParas.length - 1];
        }

        for (int i = 1; i <= remainingPages; i++) {
            boolean valid = false;
            String cleanedPage = "";
            int attempts = 0;

            while (!valid && attempts < 3) {
                String prompt;
                if (i == 1) {
                    prompt = "You are a cinematic story writer. Continue the ongoing story.\n\n" +
                            "User chose:\n" + choice + "\n\n" +
                            "Previous context (last part of previous page):\n" + previousContext + "\n\n" +
                            "Generate the next page (Page 1 of " + remainingPages + " remaining).\n\n" +
                            "REQUIREMENTS:\n" +
                            "* Must contain at least 280–350 words\n" +
                            "* Must be detailed with descriptions and dialogues\n" +
                            "* Must continue logically from previous page\n" +
                            "* Do NOT shorten content\n" +
                            "* After each page, generate 3 meaningful, story-based choices.\n\n" +
                            "Each choice must:\n" +
                            "* Be a complete sentence\n" +
                            "* Be specific to the story context\n" +
                            "* Continue or influence the storyline\n" +
                            "* NOT be generic placeholders\n\n" +
                            "FORMAT STRICTLY as follows:\n\n" +
                            "[280–350 words of detailed story content]\n\n" +
                            "Choices:\n" +
                            "1. [Full meaningful choice sentence]\n" +
                            "2. [Full meaningful choice sentence]\n" +
                            "3. [Full meaningful choice sentence]\n\n" +
                            "IMPORTANT:\n" +
                            "* Do NOT output 'Option A', 'Option B', or similar placeholders\n" +
                            "* Each choice must be unique and descriptive";
                } else {
                    prompt = "You are a cinematic story writer.\n\n" +
                            "Generate the next page (Page " + i + " of " + remainingPages + " remaining).\n\n" +
                            "REQUIREMENTS:\n" +
                            "* Must contain at least 280–350 words\n" +
                            "* Must be detailed with descriptions and dialogues\n" +
                            "* Must continue logically from previous page\n" +
                            "* Do NOT shorten content\n" +
                            "* After each page, generate 3 meaningful, story-based choices.\n\n" +
                            "Each choice must:\n" +
                            "* Be a complete sentence\n" +
                            "* Be specific to the story context\n" +
                            "* Continue or influence the storyline\n" +
                            "* NOT be generic placeholders\n\n" +
                            "Original User Choice that led here:\n" + choice + "\n\n" +
                            "Previous context (last part of previous page):\n" + previousContext + "\n\n" +
                            "FORMAT STRICTLY as follows:\n\n" +
                            "[280–350 words of detailed story content]\n\n" +
                            "Choices:\n" +
                            "1. [Full meaningful choice sentence]\n" +
                            "2. [Full meaningful choice sentence]\n" +
                            "3. [Full meaningful choice sentence]\n\n" +
                            "IMPORTANT:\n" +
                            "* Do NOT output 'Option A', 'Option B', or similar placeholders\n" +
                            "* Each choice must be unique and descriptive";
                }

                String result = callGroq(prompt, 1500);
                cleanedPage = result.replaceAll("\\*\\*Page\\s*\\d+\\*\\*", "").trim();

                int wordCount = cleanedPage.split("\\s+").length;
                if (wordCount >= 280) {
                    valid = true;
                }
                attempts++;
                
                if (!valid && attempts < 3) {
                    Thread.sleep(1500);
                }
            }

            pages.add(cleanedPage);

            String storyOnly = cleanedPage.replaceAll("Choices:[\\s\\S]*", "").trim();
            String[] paragraphs = storyOnly.split("\n\n");
            if (paragraphs.length >= 2) {
                previousContext = paragraphs[paragraphs.length - 2] + "\n\n" + paragraphs[paragraphs.length - 1];
            } else {
                previousContext = storyOnly;
            }
            
            if (i < remainingPages) {
                Thread.sleep(1500);
            }
        }

        return pages;
    }

    // --------------------------------------------------
    // GROQ CALL
    // --------------------------------------------------

    private String callGroq(String prompt, int maxTokens) throws Exception {
        return callGroq(prompt, maxTokens, "llama-3.3-70b-versatile");
    }

    private String callGroq(String prompt, int maxTokens, String model) throws Exception {

        if ("YOUR_API_KEY".equals(API_KEY) || API_KEY == null || API_KEY.isEmpty()) {
            throw new Exception(
                    "GROQ_API_KEY is missing! Please configure the GROQ_API_KEY environment variable.");
        }

        Map<String, Object> body = new HashMap<>();

        body.put("model", model);

        List<Map<String, String>> messages = new ArrayList<>();
        messages.add(Map.of("role", "user", "content", prompt));

        body.put("messages", messages);
        body.put("temperature", 0.8);
        body.put("max_tokens", maxTokens);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("Authorization", "Bearer " + API_KEY);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

        try {

            ResponseEntity<String> response = restTemplate.postForEntity(
                    URL,
                    entity,
                    String.class);

            JsonNode root = mapper.readTree(response.getBody());

            return root
                    .get("choices")
                    .get(0)
                    .get("message")
                    .get("content")
                    .asText();

        } catch (Exception e) {

            // If rate limited, wait 10 seconds before retry
            Thread.sleep(10000);

            ResponseEntity<String> response = restTemplate.postForEntity(
                    URL,
                    entity,
                    String.class);

            JsonNode root = mapper.readTree(response.getBody());

            return root
                    .get("choices")
                    .get(0)
                    .get("message")
                    .get("content")
                    .asText();
        }
    }

    // --------------------------------------------------
    // SPLIT PAGES
    // --------------------------------------------------

    private List<String> splitPages(String text) {

        List<String> pages = new ArrayList<>();

        String[] splits = text.split("\\*\\*Page\\s*\\d+\\*\\*");

        for (String s : splits) {
            if (!s.trim().isEmpty()) {
                pages.add(s.trim());
            }
        }

        return pages;
    }

    // --------------------------------------------------
    // TRANSLATE SCRIPT (RATE LIMIT FIXED)
    // --------------------------------------------------

    // --------------------------------------------------
    // TRANSLATE SCRIPT (RATE LIMIT SAFE)
    // --------------------------------------------------

    public List<String> translateScript(
            List<String> pages,
            String language) throws Exception {

        List<String> translatedPages = new ArrayList<>();
        int CHUNK_SIZE = 250; 

        for (int i = 0; i < pages.size(); i++) {
            
            String[] words = pages.get(i).split("\\s+");
            StringBuilder finalTranslatedPage = new StringBuilder();
            StringBuilder currentChunk = new StringBuilder();
            int wordCount = 0;

            for (int k = 0; k < words.length; k++) {
                currentChunk.append(words[k]).append(" ");
                wordCount++;
                
                if (wordCount >= CHUNK_SIZE || k == words.length - 1) {
                    
                    String chunkText = currentChunk.toString().trim();
                    if (!chunkText.isEmpty()) {
                        String prompt = "Translate the following text to " + language + ". Output ONLY in " + language + ". Do NOT return English under any circumstances.\n\n" + chunkText;
                        
                        String translatedChunk = callGroq(prompt, 600, "llama-3.1-8b-instant");
                        finalTranslatedPage.append(translatedChunk).append(" ");
                        
                        // Add a delay of 2 seconds between requests
                        Thread.sleep(2000);
                    }
                    
                    currentChunk = new StringBuilder();
                    wordCount = 0;
                }
            }
            
            translatedPages.add(finalTranslatedPage.toString().trim());
        }

        return translatedPages;
    }
}