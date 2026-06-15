package mth.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import mth.models.Teams;

@Repository
public interface TeamsRepository extends JpaRepository<Teams, Long> {

	@Query("select T from Teams T where T.status=1 order by T.teamname")
	public List<Teams> activeTeams();

	@Query("select T.teamid from Teams T where lower(T.teamname)=lower(:teamname)")
	public Object checkByName(@Param("teamname") String teamname);
}
