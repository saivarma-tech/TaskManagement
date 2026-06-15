from pydantic import BaseModel

class SignupSchema(BaseModel):
    fullname: str
    phone: str
    email: str
    password: str

class SigninSchema(BaseModel):
    username: str
    password: str

class UserSchema(BaseModel):
    fullname: str
    phone: str
    email: str
    password: str
    role: int
    status: int
    teamid: int | None = None

class TeamSchema(BaseModel):
    teamname: str
    description: str = ""
    status: int = 1

class AssignmentSchema(BaseModel):
    taskid: str
    userid: int
    teamid: int
    assignedby: int = 0

class TasksSchema(BaseModel):
    model_config = {"extra": "ignore"}
    title: str
    description: str
    createdby: int = 0
    assignedto: int
    team: str
    priority: int
    deadline: str
    status: int
