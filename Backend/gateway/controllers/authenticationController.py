from fastapi import APIRouter, Header
from models.schemas import SignupSchema, SigninSchema, UserSchema, TeamSchema, AssignmentSchema
import httpx

router = APIRouter(prefix="/authservice")

SPRING_URL = "http://localhost:8001"

@router.post("/signup")
async def signup(U: SignupSchema):
    async with httpx.AsyncClient() as client:
        response = await client.post(SPRING_URL + "/user/signup", json=U.model_dump())
    return response.json()

@router.post("/signin")
async def signin(U: SigninSchema):
    async with httpx.AsyncClient() as client:
        response = await client.post(SPRING_URL + "/user/signin", json=U.model_dump())
    return response.json()

@router.get("/rbac")
async def rbac(Token: str = Header(...)):
    async with httpx.AsyncClient() as client:
        response = await client.get(SPRING_URL + "/user/uinfo", headers={"Token": Token})
    return response.json()

@router.get("/profile")
async def getProfile(Token: str = Header(...)):
    async with httpx.AsyncClient() as client:
        response = await client.get(SPRING_URL + "/user/profile", headers={"Token": Token})
    return response.json()

@router.get("/getallusers/{PAGE}/{SIZE}")
async def getAllUsers(PAGE: int, SIZE: int, Token: str = Header(...)):
    async with httpx.AsyncClient() as client:
        response = await client.get(SPRING_URL + f"/user/getallusers/{PAGE}/{SIZE}", headers={"Token": Token})
    return response.json()

@router.post("/saveuser")
async def saveUser(data: UserSchema, Token: str = Header(...)):
    async with httpx.AsyncClient() as client:
        response = await client.post(SPRING_URL + "/user/saveuser", json=data.model_dump(), headers={"Token": Token})
    return response.json()

@router.get("/getuser/{ID}")
async def getUser(ID: int, Token: str = Header(...)):
    async with httpx.AsyncClient() as client:
        response = await client.get(SPRING_URL + f"/user/getuser/{ID}", headers={"Token": Token})
    return response.json()

@router.put("/updateuser/{ID}")
async def updateUser(ID: int, data: UserSchema, Token: str = Header(...)):
    async with httpx.AsyncClient() as client:
        response = await client.put(SPRING_URL + f"/user/updateuser/{ID}", json=data.model_dump(), headers={"Token": Token})
    return response.json()

@router.delete("/deleteuser/{ID}")
async def deleteUser(ID: int, Token: str = Header(...)):
    async with httpx.AsyncClient() as client:
        response = await client.delete(SPRING_URL + f"/user/deleteuser/{ID}", headers={"Token": Token})
    return response.json()

@router.get("/searchuser/{KEY}")
async def searchUser(KEY: str, Token: str = Header(...)):
    async with httpx.AsyncClient() as client:
        response = await client.get(SPRING_URL + f"/user/searchuser/{KEY}", headers={"Token": Token})
    return response.json()

@router.get("/teams")
async def getTeams(Token: str = Header(...)):
    async with httpx.AsyncClient() as client:
        response = await client.get(SPRING_URL + "/user/teams", headers={"Token": Token})
    return response.json()

@router.get("/activeteams")
async def getActiveTeams(Token: str = Header(...)):
    async with httpx.AsyncClient() as client:
        response = await client.get(SPRING_URL + "/user/activeteams", headers={"Token": Token})
    return response.json()

@router.post("/saveteam")
async def saveTeam(data: TeamSchema, Token: str = Header(...)):
    async with httpx.AsyncClient() as client:
        response = await client.post(SPRING_URL + "/user/saveteam", json=data.model_dump(), headers={"Token": Token})
    return response.json()

@router.put("/updateteam/{ID}")
async def updateTeam(ID: int, data: TeamSchema, Token: str = Header(...)):
    async with httpx.AsyncClient() as client:
        response = await client.put(SPRING_URL + f"/user/updateteam/{ID}", json=data.model_dump(), headers={"Token": Token})
    return response.json()

@router.delete("/deleteteam/{ID}")
async def deleteTeam(ID: int, Token: str = Header(...)):
    async with httpx.AsyncClient() as client:
        response = await client.delete(SPRING_URL + f"/user/deleteteam/{ID}", headers={"Token": Token})
    return response.json()

@router.post("/saveassignment")
async def saveAssignment(data: AssignmentSchema, Token: str = Header(...)):
    async with httpx.AsyncClient() as client:
        response = await client.post(SPRING_URL + "/user/saveassignment", json=data.model_dump(), headers={"Token": Token})
    return response.json()

@router.get("/assignments/{TASKID}")
async def getAssignments(TASKID: str, Token: str = Header(...)):
    async with httpx.AsyncClient() as client:
        response = await client.get(SPRING_URL + f"/user/assignments/{TASKID}", headers={"Token": Token})
    return response.json()
