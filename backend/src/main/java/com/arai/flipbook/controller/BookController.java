package com.arai.flipbook.controller;

import com.arai.flipbook.dto.BookResponse;
import com.arai.flipbook.service.BookService;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.support.ResourceRegion;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Path;
import java.util.List;

@RestController
@RequestMapping("/api/books")
public class BookController {
    private final BookService service;
    public BookController(BookService service) { this.service = service; }

    @GetMapping
    public List<BookResponse> list() {
        return service.publicBooks().stream().map(BookResponse::from).toList();
    }

    @GetMapping("/{id}")
    public BookResponse get(@PathVariable Long id) { return BookResponse.from(service.getPublicBook(id)); }

    @GetMapping("/{id}/thumbnail")
    public ResponseEntity<FileSystemResource> thumbnail(@PathVariable Long id) throws java.io.IOException {
        var book = service.getPublicBook(id);
        Path path = service.thumbnailPath(book);
        String filename = book.getThumbnailFilename().toLowerCase();
        MediaType type = filename.endsWith(".png") ? MediaType.IMAGE_PNG
            : filename.endsWith(".webp") ? MediaType.parseMediaType("image/webp") : MediaType.IMAGE_JPEG;
        return ResponseEntity.ok().contentType(type)
            .cacheControl(CacheControl.maxAge(java.time.Duration.ofHours(1)).cachePrivate())
            .body(new FileSystemResource(path));
    }

    @GetMapping("/{id}/pdf")
    public ResponseEntity<?> pdf(@PathVariable Long id,
                                 @RequestHeader HttpHeaders headers) throws java.io.IOException {
        var book = service.getPublicBook(id);
        Path path = service.pdfPath(book);
        var resource = new FileSystemResource(path);
        long length = resource.contentLength();
        var disposition = ContentDisposition.inline().filename(book.getOriginalFilename()).build().toString();
        var response = ResponseEntity.ok()
            .contentType(MediaType.APPLICATION_PDF)
            .header(HttpHeaders.CONTENT_DISPOSITION, disposition)
            .header(HttpHeaders.ACCEPT_RANGES, "bytes")
            .cacheControl(CacheControl.maxAge(java.time.Duration.ofHours(1)).cachePrivate())
            .lastModified(java.nio.file.Files.getLastModifiedTime(path).toMillis());

        List<org.springframework.http.HttpRange> ranges = headers.getRange();
        if (!ranges.isEmpty()) {
            List<ResourceRegion> regions = org.springframework.http.HttpRange.toResourceRegions(ranges, resource);
            if (regions.size() == 1) {
                ResourceRegion region = regions.get(0);
                long start = region.getPosition();
                long end = Math.min(start + region.getCount() - 1, length - 1);
                return ResponseEntity.status(HttpStatus.PARTIAL_CONTENT)
                    .contentType(MediaType.APPLICATION_PDF)
                    .header(HttpHeaders.CONTENT_DISPOSITION, disposition)
                    .header(HttpHeaders.ACCEPT_RANGES, "bytes")
                    .header(HttpHeaders.CONTENT_RANGE, "bytes " + start + "-" + end + "/" + length)
                    .contentLength(end - start + 1)
                    .cacheControl(CacheControl.maxAge(java.time.Duration.ofHours(1)).cachePrivate())
                    .body(region);
            }
            return ResponseEntity.status(HttpStatus.PARTIAL_CONTENT)
                .contentType(MediaType.APPLICATION_PDF)
                .body(regions);
        }
        return response.contentLength(length).body(resource);
    }
}
