import mongoose from "mongoose";

const teamEmbeddingSchema = new mongoose.Schema({
    createdby: { type: Number, required: true },
    team: { type: String, required: true },
    text: { type: String, required: true },
    vector: { type: [Number], required: true },
    taskcount: { type: Number, default: 0 }
},
{
    timestamps: { createdAt: 'createdat', updatedAt: 'updatedat' }
});

teamEmbeddingSchema.index({createdby: 1, team: 1}, {unique: true});

const TeamEmbeddings = mongoose.model("team_embeddings", teamEmbeddingSchema);
export default TeamEmbeddings;
