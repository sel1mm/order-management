export async function paginate(Model, filter, { page = 1, limit = 10 } = {}) {
  const totalItems = await Model.countDocuments(filter);
  const data = await Model.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit);
  return { data, pagination: { page, limit, totalItems, totalPages: Math.ceil(totalItems / limit) } };
}
