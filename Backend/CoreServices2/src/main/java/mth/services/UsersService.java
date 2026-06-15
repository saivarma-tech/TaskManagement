package mth.services;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import mth.models.Roles;
import mth.models.Assignments;
import mth.models.Teams;
import mth.models.Users;
import mth.repository.AssignmentsRepository;
import mth.repository.RoleRepository;
import mth.repository.TeamsRepository;
import mth.repository.UsersRepository;

@Service
public class UsersService {

	@Autowired
	UsersRepository UR;

	@Autowired
	JwtService JWT;

	@Autowired
	RoleRepository RR;

	@Autowired
	TeamsRepository TR;

	@Autowired
	AssignmentsRepository AR;

	public Object signup(Users U) {
		Map<String, Object> response = new HashMap<>();
		try {
			Object id = UR.checkByEmail(U.getEmail());
			if (id != null) {
				response.put("code", 501);
				response.put("message", "Email ID already registered");
			} else {
				U.setRole(1);
				U.setStatus(1);
				UR.save(U);
				response.put("code", 200);
				response.put("message", "User account has been created.");
			}
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object signin(Map<String, Object> data) {
		Map<String, Object> response = new HashMap<>();
		try {
			Users U = (Users) UR.findByCredentials(
				data.get("username").toString(),
				data.get("password").toString()
			);
			if (U != null) {
				response.put("code", 200);
				response.put("jwt", JWT.generateJWT(data.get("username"), U.getRole(), U.getId()));
			} else {
				response.put("code", 404);
				response.put("message", "Invalid Credentials!");
			}
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object uinfo(String token) {
		Map<String, Object> response = new HashMap<>();
		try {
			Map<String, Object> payload = JWT.validateJWT(token);
			String email = (String) payload.get("username");
			Users U = (Users) UR.findByEmail(email);
			List<Object> menuList = UR.getMenus(Long.valueOf(U.getRole()));
			response.put("code", 200);
			response.put("fullname", U.getFullname());
			response.put("menulist", menuList);
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object getProfile(String token) {
		Map<String, Object> response = new HashMap<>();
		try {
			Map<String, Object> payload = JWT.validateJWT(token);
			String email = (String) payload.get("username");
			Object user = UR.profileByEmail(email);
			response.put("code", 200);
			response.put("user", user);
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object getAllusers(int page, int size, String token) {
		Map<String, Object> response = new HashMap<>();
		try {
			JWT.validateJWT(token);
			Pageable pageable = PageRequest.of(page - 1, size);
			Page<Users> users = UR.findAll(pageable);
			List<Roles> roles = RR.findAll();
			List<Teams> teams = TR.activeTeams();
			response.put("code", 200);
			response.put("page", page);
			response.put("size", size);
			response.put("totalpages", users.getTotalPages());
			response.put("users", users.getContent());
			response.put("roles", roles);
			response.put("teams", teams);
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object saveUser(Users U, String token) {
		Map<String, Object> response = new HashMap<>();
		try {
			JWT.validateJWT(token);
			Object id = UR.checkByEmail(U.getEmail());
			if (id != null)
				throw new Exception("Email ID already registered");
			UR.save(U);
			response.put("code", 200);
			response.put("message", "New user account has been created.");
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object getUser(Long id, String token) {
		Map<String, Object> response = new HashMap<>();
		try {
			JWT.validateJWT(token);
			Users U = UR.findById(id).orElseThrow(() -> new Exception("User not found"));
			response.put("code", 200);
			response.put("user", U);
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object updateUser(Long id, Users U, String token) {
		Map<String, Object> response = new HashMap<>();
		try {
			JWT.validateJWT(token);
			U.setId(id);
			UR.save(U);
			response.put("code", 200);
			response.put("message", "User has been updated.");
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object deleteUser(Long id, String token) {
		Map<String, Object> response = new HashMap<>();
		try {
			JWT.validateJWT(token);
			UR.deleteById(id);
			response.put("code", 200);
			response.put("message", "User has been deleted.");
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object searchUser(String key, String token) {
		Map<String, Object> response = new HashMap<>();
		try {
			JWT.validateJWT(token);
			List<Object> users = UR.searchUser(key);
			response.put("code", 200);
			response.put("users", users);
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object getTeams(String token) {
		Map<String, Object> response = new HashMap<>();
		try {
			JWT.validateJWT(token);
			response.put("code", 200);
			response.put("teams", TR.findAll());
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object getActiveTeams(String token) {
		Map<String, Object> response = new HashMap<>();
		try {
			JWT.validateJWT(token);
			response.put("code", 200);
			response.put("teams", TR.activeTeams());
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object saveTeam(Teams T, String token) {
		Map<String, Object> response = new HashMap<>();
		try {
			JWT.validateJWT(token);
			Object id = TR.checkByName(T.getTeamname());
			if (id != null)
				throw new Exception("Team already exists");
			if (T.getStatus() == 0)
				T.setStatus(1);
			TR.save(T);
			response.put("code", 200);
			response.put("message", "Team has been created.");
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object updateTeam(Long id, Teams T, String token) {
		Map<String, Object> response = new HashMap<>();
		try {
			JWT.validateJWT(token);
			T.setTeamid(id);
			TR.save(T);
			response.put("code", 200);
			response.put("message", "Team has been updated.");
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object deleteTeam(Long id, String token) {
		Map<String, Object> response = new HashMap<>();
		try {
			JWT.validateJWT(token);
			TR.deleteById(id);
			response.put("code", 200);
			response.put("message", "Team has been deleted.");
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object saveAssignment(Assignments A, String token) {
		Map<String, Object> response = new HashMap<>();
		try {
			Map<String, Object> payload = JWT.validateJWT(token);
			A.setAssignedby(Long.valueOf(payload.get("crid").toString()));
			A.setAssignedat(LocalDateTime.now());
			AR.save(A);
			response.put("code", 200);
			response.put("message", "Assignment ownership has been recorded.");
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}

	public Object getAssignments(String taskid, String token) {
		Map<String, Object> response = new HashMap<>();
		try {
			JWT.validateJWT(token);
			response.put("code", 200);
			response.put("assignments", AR.findByTaskid(taskid));
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}
}
