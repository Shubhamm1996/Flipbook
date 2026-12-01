package com.arai.flipbook.dto;

import com.arai.flipbook.entity.Book;
import java.time.LocalDateTime;

public record BookResponse(
    Long id, String title, String author, String category, String description,
    String originalFilename, long fileSize, boolean published,
    LocalDateTime createdAt, LocalDateTime updatedAt, String pdfUrl, String thumbnailUrl
) {
    public static BookResponse from(Book b) {
        return new BookResponse(b.getId(), b.getTitle(), b.getAuthor(), b.getCategory(),
            b.getDescription(), b.getOriginalFilename(), b.getFileSize(), b.isPublished(),
            b.getCreatedAt(), b.getUpdatedAt(), "/api/books/" + b.getId() + "/pdf",
            b.getThumbnailFilename() == null ? null : "/api/books/" + b.getId() + "/thumbnail");
    }
}
