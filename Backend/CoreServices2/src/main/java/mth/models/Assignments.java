package mth.models;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name="assignments")
public class Assignments {

	@Id
	@GeneratedValue(strategy=GenerationType.IDENTITY)
	Long assignmentid;

	String taskid;
	Long userid;
	Long teamid;
	Long assignedby;
	LocalDateTime assignedat;

	public Long getAssignmentid() {
		return assignmentid;
	}

	public void setAssignmentid(Long assignmentid) {
		this.assignmentid = assignmentid;
	}

	public String getTaskid() {
		return taskid;
	}

	public void setTaskid(String taskid) {
		this.taskid = taskid;
	}

	public Long getUserid() {
		return userid;
	}

	public void setUserid(Long userid) {
		this.userid = userid;
	}

	public Long getTeamid() {
		return teamid;
	}

	public void setTeamid(Long teamid) {
		this.teamid = teamid;
	}

	public Long getAssignedby() {
		return assignedby;
	}

	public void setAssignedby(Long assignedby) {
		this.assignedby = assignedby;
	}

	public LocalDateTime getAssignedat() {
		return assignedat;
	}

	public void setAssignedat(LocalDateTime assignedat) {
		this.assignedat = assignedat;
	}
}
