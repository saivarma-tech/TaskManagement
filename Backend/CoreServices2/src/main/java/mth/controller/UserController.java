package mth.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import mth.models.Assignments;
import mth.models.Teams;
import mth.models.Users;
import mth.services.UsersService;

@RestController
@RequestMapping("/user")
public class UserController {

	@Autowired
	UsersService US;

	@PostMapping("/signup")
	public Object signup(@RequestBody Users U) {
		return US.signup(U);
	}

	@PostMapping("/signin")
	public Object signin(@RequestBody Map<String, Object> data) {
		return US.signin(data);
	}

	@GetMapping("/uinfo")
	public Object uinfo(@RequestHeader("Token") String token) {
		return US.uinfo(token);
	}

	@GetMapping("/profile")
	public Object profile(@RequestHeader("Token") String token) {
		return US.getProfile(token);
	}

	@GetMapping("/getallusers/{PAGE}/{SIZE}")
	public Object getAllUsers(@PathVariable("PAGE") int page, @PathVariable("SIZE") int size, @RequestHeader("Token") String token) {
		return US.getAllusers(page, size, token);
	}

	@PostMapping("/saveuser")
	public Object saveUser(@RequestBody Users U, @RequestHeader("Token") String token) {
		return US.saveUser(U, token);
	}

	@GetMapping("/getuser/{ID}")
	public Object getUser(@PathVariable("ID") Long id, @RequestHeader("Token") String token) {
		return US.getUser(id, token);
	}

	@PutMapping("/updateuser/{ID}")
	public Object updateUser(@PathVariable("ID") Long id, @RequestBody Users U, @RequestHeader("Token") String token) {
		return US.updateUser(id, U, token);
	}

	@DeleteMapping("/deleteuser/{ID}")
	public Object deleteUser(@PathVariable("ID") Long id, @RequestHeader("Token") String token) {
		return US.deleteUser(id, token);
	}

	@GetMapping("/searchuser/{KEY}")
	public Object searchUser(@PathVariable("KEY") String key, @RequestHeader("Token") String token) {
		return US.searchUser(key, token);
	}

	@GetMapping("/teams")
	public Object getTeams(@RequestHeader("Token") String token) {
		return US.getTeams(token);
	}

	@GetMapping("/activeteams")
	public Object getActiveTeams(@RequestHeader("Token") String token) {
		return US.getActiveTeams(token);
	}

	@PostMapping("/saveteam")
	public Object saveTeam(@RequestBody Teams T, @RequestHeader("Token") String token) {
		return US.saveTeam(T, token);
	}

	@PutMapping("/updateteam/{ID}")
	public Object updateTeam(@PathVariable("ID") Long id, @RequestBody Teams T, @RequestHeader("Token") String token) {
		return US.updateTeam(id, T, token);
	}

	@DeleteMapping("/deleteteam/{ID}")
	public Object deleteTeam(@PathVariable("ID") Long id, @RequestHeader("Token") String token) {
		return US.deleteTeam(id, token);
	}

	@PostMapping("/saveassignment")
	public Object saveAssignment(@RequestBody Assignments A, @RequestHeader("Token") String token) {
		return US.saveAssignment(A, token);
	}

	@GetMapping("/assignments/{TASKID}")
	public Object getAssignments(@PathVariable("TASKID") String taskid, @RequestHeader("Token") String token) {
		return US.getAssignments(taskid, token);
	}
}
