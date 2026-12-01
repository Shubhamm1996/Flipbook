package com.arai.flipbook.service;

import com.arai.flipbook.entity.Book;
import com.arai.flipbook.repository.BookRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.UUID;

@Service
public class BookService {
    private final BookRepository books;
    private final Path uploadRoot;

    public BookService(BookRepository books, @Value("${app.storage.upload-dir}") String uploadDir)
        throws IOException {
        this.books = books;
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
        Files.createDirectories(uploadRoot);
    }

    public List<Book> publicBooks() { return books.findByPublishedTrueOrderByCreatedAtDesc(); }
    public List<Book> allBooks() { return books.findAllByOrderByCreatedAtDesc(); }

    public Book getPublicBook(Long id) {
        Book book = books.findById(id).orElseThrow(() -> new IllegalArgumentException("Book not found"));
        if (!book.isPublished()) throw new IllegalArgumentException("Book not found");
        return book;
    }

    public Book upload(String title, String author, String category, String description,
                       MultipartFile pdf, MultipartFile thumbnail) throws IOException {
        if (pdf == null || pdf.isEmpty()) throw new IllegalArgumentException("Select a PDF file.");
        String original = pdf.getOriginalFilename() == null ? "book.pdf" : Paths.get(pdf.getOriginalFilename()).getFileName().toString();
        if (!original.toLowerCase().endsWith(".pdf") ||
            (pdf.getContentType() != null && !pdf.getContentType().equalsIgnoreCase("application/pdf"))) {
            throw new IllegalArgumentException("Only PDF files are allowed.");
        }
        if (pdf.getSize() > 100L * 1024 * 1024) throw new IllegalArgumentException("PDF exceeds 100 MB.");
        byte[] header = pdf.getBytes();
        if (header.length < 5 || header[0] != '%' || header[1] != 'P' || header[2] != 'D' || header[3] != 'F' || header[4] != '-') {
            throw new IllegalArgumentException("The uploaded file is not a valid PDF.");
        }

        String stored = UUID.randomUUID() + ".pdf";
        String storedThumbnail = null;
        if (thumbnail != null && !thumbnail.isEmpty()) {
            String type = thumbnail.getContentType();
            if (thumbnail.getSize() > 5L * 1024 * 1024 || type == null ||
                !(type.equalsIgnoreCase("image/jpeg") || type.equalsIgnoreCase("image/png") || type.equalsIgnoreCase("image/webp"))) {
                throw new IllegalArgumentException("Thumbnail must be a JPEG, PNG, or WebP image up to 5 MB.");
            }
            storedThumbnail = UUID.randomUUID() + extensionForImage(type);
            try (var input = thumbnail.getInputStream()) {
                Files.copy(input, uploadRoot.resolve(storedThumbnail));
            }
        }
        Path destination = uploadRoot.resolve(stored).normalize();
        if (!destination.startsWith(uploadRoot)) throw new IllegalArgumentException("Invalid upload path.");
        Files.write(destination, header, StandardOpenOption.CREATE_NEW);

        Book book = new Book();
        book.setTitle(requireTitle(title));
        book.setAuthor(blankToNull(author));
        book.setCategory(blankToNull(category));
        book.setDescription(blankToNull(description));
        book.setStoredFilename(stored);
        book.setOriginalFilename(original);
        book.setThumbnailFilename(storedThumbnail);
        book.setFileSize(pdf.getSize());
        book.setPublished(false);
        return books.save(book);
    }

    public Book update(Long id, String title, String author, String category, String description) {
        Book book = books.findById(id).orElseThrow(() -> new IllegalArgumentException("Book not found"));
        book.setTitle(requireTitle(title));
        book.setAuthor(blankToNull(author));
        book.setCategory(blankToNull(category));
        book.setDescription(blankToNull(description));
        return books.save(book);
    }

    public Book publish(Long id, boolean published) {
        Book book = books.findById(id).orElseThrow(() -> new IllegalArgumentException("Book not found"));
        book.setPublished(published);
        return books.save(book);
    }

    public Path pdfPath(Book book) {
        Path path = uploadRoot.resolve(book.getStoredFilename()).normalize();
        if (!path.startsWith(uploadRoot) || !Files.exists(path)) throw new IllegalArgumentException("PDF file is missing.");
        return path;
    }

    public Path thumbnailPath(Book book) {
        if (book.getThumbnailFilename() == null) throw new IllegalArgumentException("Thumbnail not found.");
        Path path = uploadRoot.resolve(book.getThumbnailFilename()).normalize();
        if (!path.startsWith(uploadRoot) || !Files.exists(path)) throw new IllegalArgumentException("Thumbnail file is missing.");
        return path;
    }

    private String extensionForImage(String contentType) {
        return switch (contentType.toLowerCase()) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            default -> ".webp";
        };
    }

    public void delete(Long id) throws IOException {
        Book book = books.findById(id).orElseThrow(() -> new IllegalArgumentException("Book not found"));
        Files.deleteIfExists(pdfPath(book));
        if (book.getThumbnailFilename() != null) Files.deleteIfExists(uploadRoot.resolve(book.getThumbnailFilename()).normalize());
        books.delete(book);
    }

    private String requireTitle(String title) {
        if (title == null || title.isBlank()) throw new IllegalArgumentException("Book title is required.");
        return title.trim();
    }
    private String blankToNull(String value) { return value == null || value.isBlank() ? null : value.trim(); }
}
