package mth;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import mth.models.Teams;
import mth.repository.TeamsRepository;

@SpringBootApplication
public class CoreServices2Application {

	public static void main(String[] args) {
		SpringApplication.run(CoreServices2Application.class, args);
	}

	@Bean
	CommandLineRunner seedProjectTeams(TeamsRepository teamsRepository) {
		return args -> {
			if (teamsRepository.count() > 0)
				return;

			String[] teamNames = {"Backend", "Frontend", "UI/UX", "QA", "DevOps", "Database"};
			for (String teamName : teamNames) {
				Teams team = new Teams();
				team.setTeamname(teamName);
				team.setDescription(teamName + " project team");
				team.setStatus(1);
				teamsRepository.save(team);
			}
		};
	}

}
