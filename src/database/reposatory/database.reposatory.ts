import {
  HydratedDocument,
  Model,
  PopulateOption,
  PopulateOptions,
  QueryFilter,
  QueryOptions,
  Types,
  UpdateQuery,
} from "mongoose";

export class DatabaseReposatory<TRaw> {
  private readonly model: Model<TRaw>;
  constructor(model: Model<TRaw>) {
    this.model = model;
  }

  create(data: TRaw) {
    return this.model.create(data);
  }

  findOne({
    filter,
    select,
    populate,
  }: {
    filter: QueryFilter<TRaw>;
    select?: string;
    populate?: PopulateOptions | PopulateOptions[] | undefined;
  }) {
    let query = this.model.findOne(filter);
    if (select) {
      query = query.select(select);
    }
    if (populate) {
      query = query.populate(populate);
    }
    return query;
  }

  find({
    filter,
    select,
    populate,
  }: {
    filter?: QueryFilter<TRaw>;
    select?: string;
    populate?: PopulateOptions | PopulateOptions[] | undefined;
  }) {
    let query = this.model.find(filter);
    if (select) {
      query = query.select(select);
    }
    if (populate) {
      query = query.populate(populate);
    }
    return query;
  }
  save(doc: HydratedDocument<TRaw>) {
    return doc.save();
  }
  findById({
    id,
    select,
    populate,
  }: {
    id: string | Types.ObjectId;
    select?: string;
    populate?: PopulateOptions | PopulateOptions[] | undefined;
  }) {
    let query = this.model.findById(id);
    if (select) {
      query = query.select(select);
    }
    if (populate) {
      query = query.populate(populate);
    }
    return query;
  }

  findByIdAndDelete(id: string | Types.ObjectId) {
    return this.model.findByIdAndDelete(id);
  }

  findOneAndUpdate({
  filter,
  update,
  options = { new: true },
}: {
  filter: QueryFilter<TRaw>;
  update: UpdateQuery<TRaw>;
  options?: QueryOptions;
}) {
  return this.model.findOneAndUpdate(filter, update, options);
}
}

/**
 * update
 * delete
 * findById
 */
