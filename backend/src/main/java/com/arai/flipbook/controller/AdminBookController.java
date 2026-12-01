package com.arai.flipbook.controller;

import com.arai.flipbook.dto.BookResponse;
import com.arai.flipbook.service.BookService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/admin/books")
public class AdminBookController {
    private final BookService service;
    public AdminBookController(BookService service) { this.service = service; }

    @GetMapping
    public List<BookResponse> list() {
        return service.allBooks().stream().map(BookResponse::from).toList();
    }

    @PostMapping(consumes = "multipart/form-data")
    @ResponseStatus(HttpStatus.CREATED)
    public BookResponse upload(@RequestParam String title,
        @RequestParam(required = false) String author,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String description,
        @RequestParam MultipartFile pdf,
        @RequestParam(required = false) MultipartFile thumbnail) throws IOException {
        return BookResponse.from(service.upload(title, author, category, description, pdf, thumbnail));
    }

    public record UpdateBookRequest(String title, String author, String category, String description) {}
    @PutMapping("/{id}")
    public BookResponse update(@PathVariable Long id, @RequestBody UpdateBookRequest request) {
        return BookResponse.from(service.update(id, request.title(), request.author(),
            request.category(), request.description()));
    }

    public record PublishRequest(boolean published) {}
    @PatchMapping("/{id}/publish")
    public BookResponse publish(@PathVariable Long id, @RequestBody PublishRequest request) {
        return BookResponse.from(service.publish(id, request.published()));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) throws IOException { service.delete(id); }
}
