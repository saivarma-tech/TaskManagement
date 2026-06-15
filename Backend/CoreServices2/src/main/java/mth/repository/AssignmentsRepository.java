package mth.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import mth.models.Assignments;

@Repository
public interface AssignmentsRepository extends JpaRepository<Assignments, Long> {
	public List<Assignments> findByTaskid(String taskid);
}
