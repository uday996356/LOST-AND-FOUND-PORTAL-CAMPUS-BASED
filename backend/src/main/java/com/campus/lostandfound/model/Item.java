package com.campus.lostandfound.model;

import jakarta.validation.constraints.NotBlank;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "items")
public class Item {

    @Id
    private String id;

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Description is required")
    private String description;

    @NotBlank(message = "Location is required")
    private String location;

    @NotBlank(message = "Contact info is required")
    private String contact;

    /** "Lost" or "Found" */
    @NotBlank(message = "Type is required")
    private String type;

    /** "Active" or "Resolved" */
    private String status = "Active";

    /** Base64-encoded image (data:image/...;base64,...) */
    private String imageBase64;

    private LocalDateTime createdAt = LocalDateTime.now();

    // ── Getters & Setters ─────────────────────────────────────────────────────

    public String getId()                        { return id; }
    public void   setId(String id)               { this.id = id; }

    public String getTitle()                     { return title; }
    public void   setTitle(String title)         { this.title = title; }

    public String getDescription()               { return description; }
    public void   setDescription(String d)       { this.description = d; }

    public String getLocation()                  { return location; }
    public void   setLocation(String location)   { this.location = location; }

    public String getContact()                   { return contact; }
    public void   setContact(String contact)     { this.contact = contact; }

    public String getType()                      { return type; }
    public void   setType(String type)           { this.type = type; }

    public String getStatus()                    { return status; }
    public void   setStatus(String status)       { this.status = status; }

    public LocalDateTime getCreatedAt()          { return createdAt; }
    public void          setCreatedAt(LocalDateTime t) { this.createdAt = t; }

    public String getImageBase64()               { return imageBase64; }
    public void   setImageBase64(String img)     { this.imageBase64 = img; }
}
