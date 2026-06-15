import mongoose from "mongoose";

const taskEmbeddingSchema = new mongoose.Schema({
    createdby: { type: Number, required: true },
    taskid: { type: mongoose.Schema.Types.ObjectId, ref: "Tasks", required: true },
    text: { type: String, required: true },
    vector: { type: [Number], required: true }
},
{
    timestamps: { createdAt: 'createdat', updatedAt: 'updatedat' }
});

const TaskEmbeddings = mongoose.model("task_embeddings", taskEmbeddingSchema);
export default TaskEmbeddings;
