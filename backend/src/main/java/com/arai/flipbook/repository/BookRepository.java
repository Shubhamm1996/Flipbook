package com.arai.flipbook.repository;

import com.arai.flipbook.entity.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookRepository extends JpaRepository<Book, Long> {
    List<Book> findByPublishedTrueOrderByCreatedAtDesc();
    List<Book> findAllByOrderByCreatedAtDesc();
}
