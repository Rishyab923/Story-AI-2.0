package com.storyai.repository;

import com.storyai.model.Story;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StoryRepository extends MongoRepository<Story, String> {
    List<Story> findAllByOrderByCreatedAtDesc();
    List<Story> findByUserEmailOrderByCreatedAtDesc(String userEmail);
}
