"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseReposatory = void 0;
class DatabaseReposatory {
    model;
    constructor(model) {
        this.model = model;
    }
    create(data) {
        return this.model.create(data);
    }
    findOne({ filter, select, populate, }) {
        let query = this.model.findOne(filter);
        if (select) {
            query = query.select(select);
        }
        if (populate) {
            query = query.populate(populate);
        }
        return query;
    }
    find({ filter, select, populate, }) {
        let query = this.model.find(filter);
        if (select) {
            query = query.select(select);
        }
        if (populate) {
            query = query.populate(populate);
        }
        return query;
    }
    save(doc) {
        return doc.save();
    }
    findById({ id, select, populate, }) {
        let query = this.model.findById(id);
        if (select) {
            query = query.select(select);
        }
        if (populate) {
            query = query.populate(populate);
        }
        return query;
    }
    findByIdAndDelete(id) {
        return this.model.findByIdAndDelete(id);
    }
    findOneAndUpdate({ filter, update, options = { new: true }, }) {
        return this.model.findOneAndUpdate(filter, update, options);
    }
}
exports.DatabaseReposatory = DatabaseReposatory;
/**
 * update
 * delete
 * findById
 */
