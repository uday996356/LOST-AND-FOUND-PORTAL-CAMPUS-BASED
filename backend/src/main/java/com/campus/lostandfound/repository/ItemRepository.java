package com.campus.lostandfound.repository;

import com.campus.lostandfound.model.Item;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.util.List;

public interface ItemRepository extends MongoRepository<Item, String> {

    List<Item> findByType(String type);

    List<Item> findByStatus(String status);

    List<Item> findByTypeAndStatus(String type, String status);

    // Case-insensitive search on title or location
    @Query("{ $or: [ { title: { $regex: ?0, $options: 'i' } }, { location: { $regex: ?0, $options: 'i' } } ] }")
    List<Item> searchByKeyword(String keyword);

    @Query("{ $or: [ { title: { $regex: ?0, $options: 'i' } }, { location: { $regex: ?0, $options: 'i' } } ], type: ?1 }")
    List<Item> searchByKeywordAndType(String keyword, String type);

    @Query("{ $or: [ { title: { $regex: ?0, $options: 'i' } }, { location: { $regex: ?0, $options: 'i' } } ], status: ?1 }")
    List<Item> searchByKeywordAndStatus(String keyword, String status);

    @Query("{ $or: [ { title: { $regex: ?0, $options: 'i' } }, { location: { $regex: ?0, $options: 'i' } } ], type: ?1, status: ?2 }")
    List<Item> searchByKeywordTypeAndStatus(String keyword, String type, String status);
}
