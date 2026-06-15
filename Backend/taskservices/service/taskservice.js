import Tasks from "../models/tasks.js";
import TaskActivityLogs from "../models/taskActivityLogs.js";
import TaskEmbeddings from "../models/taskEmbeddings.js";
import TeamEmbeddings from "../models/teamEmbeddings.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import * as vectorService from './vectorService.js';

dotenv.config();

const SECRETE_KEY = process.env.SECRETE_KEY;
const STATUS_LABELS = ["Assigned", "In-Progress", "Completed"];

function taskSearchText(data){
    const statusLabel = STATUS_LABELS[Number(data.status)] || "Assigned";
    const priorityLabel = Number(data.priority) === 1 ? "High priority" : "Normal priority";
    return [
        data.title,
        data.description,
        `${data.team} team`,
        statusLabel,
        priorityLabel,
        Number(data.status) === 0 ? "pending open todo" : "",
        Number(data.status) === 1 ? "active ongoing working" : "",
        Number(data.status) === 2 ? "done finished closed" : ""
    ].filter(Boolean).join(" ");
}

async function writeActivity(task, action, actor){
    await TaskActivityLogs.create({
        taskid: task._id,
        action,
        actor,
        team: task.team,
        assignedto: task.assignedto,
        status: task.status,
        snapshot: {
            title: task.title,
            description: task.description,
            priority: task.priority,
            deadline: task.deadline
        }
    });
}

async function syncEmbeddings(task){
    const text = taskSearchText(task);
    const vector = await vectorService.generateVector(text);
    await Tasks.findByIdAndUpdate(task._id, {vector});
    await TaskEmbeddings.findOneAndUpdate(
        {taskid: task._id},
        {createdby: task.createdby, taskid: task._id, text, vector},
        {upsert: true, new: true}
    );

    const teamTasks = await Tasks.find({createdby: task.createdby, team: task.team});
    const teamText = teamTasks.map(taskSearchText).join(" ");
    const teamVector = await vectorService.generateVector(`${task.team} team ${teamText}`);
    await TeamEmbeddings.findOneAndUpdate(
        {createdby: task.createdby, team: task.team},
        {createdby: task.createdby, team: task.team, text: `${task.team} team ${teamText}`, vector: teamVector, taskcount: teamTasks.length},
        {upsert: true, new: true}
    );
}

export async function createTask(data, token){
    let response;
    try
    {
        const payload = jwt.verify(token, SECRETE_KEY); //Authorization
        data.createdby = payload.crid;
        data.vector = await vectorService.generateVector(taskSearchText(data));
        const task = await Tasks.create(data); //Insert into MongoDB
        await syncEmbeddings(task);
        await writeActivity(task, "CREATED", payload.crid);
        response = {code: 200, message: "New task has been created", task};
    }catch(e)
    {
        response = {code: 500, message: e.message};
    }
    return response;
}

//Get All Tasks
export async function getAllTasks(page, size, token)
{
    let response;
    try{
        const payload = jwt.verify(token, SECRETE_KEY); //Authorization

        //Pagination Calculation
        const skip = (page -1) * size;

        const tasks = await Tasks.find({createdby: payload.crid})
                                .skip(skip)         //Skip records for pagination
                                .limit(size)        //No of records to be fetched per page
                                .sort({_id: 1});    //Ascending order by _id (-1 for Descending order)

        const totalrecords = await Tasks.countDocuments({createdby: payload.crid});

        response = {code: 200, page: page, size: size, totalpages: Math.ceil(totalrecords / size), tasks: tasks};
    }catch(e)
    {
        response = {code: 500, message: e.message};
    }
    return response;
}

export async function getTeamTaskView(token)
{
    let response;
    try{
        const payload = jwt.verify(token, SECRETE_KEY);
        const tasks = await Tasks.find({createdby: payload.crid}).sort({team: 1, status: 1, deadline: 1});
        const teams = tasks.reduce((acc, task)=>{
            const team = task.team || "Unassigned";
            if(!acc[team])
                acc[team] = {team, total: 0, assigned: [], inprogress: [], completed: []};
            acc[team].total += 1;
            if(Number(task.status) === 0) acc[team].assigned.push(task);
            if(Number(task.status) === 1) acc[team].inprogress.push(task);
            if(Number(task.status) === 2) acc[team].completed.push(task);
            return acc;
        }, {});

        response = {code: 200, teams: Object.values(teams)};
    }catch(e)
    {
        response = {code: 500, message: e.message};
    }
    return response;
}

export async function getActivityLogs(token)
{
    let response;
    try{
        const payload = jwt.verify(token, SECRETE_KEY);
        const logs = await TaskActivityLogs.find({actor: payload.crid}).sort({createdat: -1}).limit(50);
        response = {code: 200, logs};
    }catch(e)
    {
        response = {code: 500, message: e.message};
    }
    return response;
}

//Get Task
export async function getTask(id, token)
{
    let response;
    try{
        const payload = jwt.verify(token, SECRETE_KEY); //Authorization

        const task = await Tasks.findById({_id: id});

        response = {code: 200, task: task};
    }catch(e){
        response = {code: 500, message: e.message};
    }
    return response;
}

//Update Task
export async function updateTask(id, data, token)
{
    let response;
    try{
        const payload = jwt.verify(token, SECRETE_KEY); //Authorization

        data.vector = await vectorService.generateVector(taskSearchText(data));

        const task = await Tasks.findOneAndUpdate({_id: id}, data, {new: true});
        await syncEmbeddings(task);
        await writeActivity(task, "UPDATED", payload.crid);

        response = {code: 200, message: "Task updated successfully", task};
    }catch(e)
    {
        response = {code: 500, message: e.message};
    }
    return response;
}

//Delete Task
export async function deleteTask(id, token)
{
    let response;
    try{
        const payload = jwt.verify(token, SECRETE_KEY); //Autorization

        const task = await Tasks.findOneAndDelete({_id: id});
        if(task){
            await TaskEmbeddings.findOneAndDelete({taskid: task._id});
            await writeActivity(task, "DELETED", payload.crid);
        }

        response = {code: 200, message: "Task has been deleted"};
    }catch(e)
    {
        response = {code: 500, message: e.message};
    }
    return response;
}

//Vector Search
export async function vectorSearch(query, token)
{
    let response;
    try
    {
        const payload = jwt.verify(token, SECRETE_KEY); //Authoeization

        const queryVector = await vectorService.generateVector(query);
        let atlasResults = [];
        try{
            atlasResults = await TaskEmbeddings.aggregate([
                {
                    $vectorSearch: {
                        index: "task_vector_index",
                        path: "vector",
                        queryVector,
                        numCandidates: 100,
                        limit: 10,
                        filter: {createdby: payload.crid}
                    }
                },
                {
                    $project: {
                        taskid: 1,
                        similiraty: {$meta: "vectorSearchScore"}
                    }
                }
            ]);
        }catch(e){
            atlasResults = [];
        }

        if(atlasResults.length > 0){
            const scores = new Map(atlasResults.map(result => [result.taskid.toString(), result.similiraty]));
            const taskIds = atlasResults.map(result => result.taskid);
            const tasks = await Tasks.find({_id: {$in: taskIds}, createdby: payload.crid});
            const searchResult = tasks
                .map(task => ({...task._doc, similiraty: scores.get(task._id.toString()) || 0}))
                .sort((a,b)=>b.similiraty - a.similiraty);
            return {code: 200, tasks: searchResult, page: 1, size: searchResult.length, totalpages: 1};
        }

        const tasks = await Tasks.find({createdby: payload.crid});
        const normalizedQuery = query.toLowerCase();

        const searchResult = tasks.map(task=>{
            const searchableText = taskSearchText(task).toLowerCase();
            const keywordBoost = normalizedQuery.split(/\s+/).filter(word => word.length > 2 && searchableText.includes(word)).length * 0.08;
            const similiraty = vectorService.cosineSimilarity(queryVector, task.vector || []) + keywordBoost;
            return {...task._doc, similiraty};
        })
        .filter(task => task.similiraty > 0.10)
        .sort((a,b)=>b.similiraty - a.similiraty)
        .slice(0, 10);

        response = {code: 200, tasks: searchResult, page: 1, size: searchResult.length, totalpages: 1};
    }catch(e)
    {
        response = {code: 500, message: e.message};
    }
    return response;
}
