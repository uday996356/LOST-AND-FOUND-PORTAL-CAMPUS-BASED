package com.campus.lostandfound.controller;

import com.campus.lostandfound.model.Item;
import com.campus.lostandfound.repository.ItemRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/items")
@CrossOrigin(origins = "*")   // allow frontend (file:// or localhost) to call the API
public class ItemController {

    private final ItemRepository repo;

    public ItemController(ItemRepository repo) {
        this.repo = repo;
    }

    // ── GET /api/items  (with optional filters) ───────────────────────────────
    @GetMapping
    public List<Item> getItems(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status) {

        boolean hasSearch = search != null && !search.isBlank();
        boolean hasType   = type   != null && !type.isBlank();
        boolean hasStatus = status != null && !status.isBlank();

        if (hasSearch && hasType && hasStatus) return repo.searchByKeywordTypeAndStatus(search, type, status);
        if (hasSearch && hasType)              return repo.searchByKeywordAndType(search, type);
        if (hasSearch && hasStatus)            return repo.searchByKeywordAndStatus(search, status);
        if (hasSearch)                         return repo.searchByKeyword(search);
        if (hasType   && hasStatus)            return repo.findByTypeAndStatus(type, status);
        if (hasType)                           return repo.findByType(type);
        if (hasStatus)                         return repo.findByStatus(status);

        return repo.findAll();
    }

    // ── POST /api/items ───────────────────────────────────────────────────────
    @PostMapping
    public ResponseEntity<Item> createItem(@Valid @RequestBody Item item) {
        item.setStatus("Active");
        return ResponseEntity.ok(repo.save(item));
    }

    // ── PATCH /api/items/{id}/resolve ─────────────────────────────────────────
    @PatchMapping("/{id}/resolve")
    public ResponseEntity<Item> resolveItem(@PathVariable String id) {
        return repo.findById(id).map(item -> {
            item.setStatus("Resolved");
            return ResponseEntity.ok(repo.save(item));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ── DELETE /api/items/{id} ────────────────────────────────────────────────
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteItem(@PathVariable String id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
