#!/usr/bin/env python3
"""
Crystal Clear Example
=====================
This file demonstrates holistic crystal clear naming throughout:
- Clear file name: shows_crystal_clear_naming_example.py
- Clear class names: PersonWhoDoesWork, ThingToDo
- Clear function names: handle_what_client_wants(), do_the_actual_work()
- Clear variable names: person_doing_work, job_to_be_done

NO CORPORATE JARGON ANYWHERE!
"""

class PersonWhoDoesWork:
    """A person who can do work tasks"""

    def __init__(self, person_name: str, what_they_are_good_at: list):
        self.person_name = person_name
        self.what_they_are_good_at = what_they_are_good_at
        self.currently_working = False
        self.how_many_jobs_completed = 0

    def can_do_this_job(self, job_to_be_done: 'ThingToDo') -> bool:
        """Check if this person can do the job"""
        skill_needed = job_to_be_done.skill_needed
        return skill_needed in self.what_they_are_good_at

    def do_the_actual_work(self, job_to_be_done: 'ThingToDo') -> 'WhatWeGot':
        """Actually do the work and return results"""
        if not self.can_do_this_job(job_to_be_done):
            return WhatWeGot(
                work_completed=False,
                why_it_failed="Person doesn't have the right ability_someone_has"
            )

        self.currently_working = True
        print(f"{self.person_name} is working on: {job_to_be_done.what_needs_to_be_done}")

        # Simulate doing the work
        work_result = f"Completed: {job_to_be_done.what_needs_to_be_done}"

        self.currently_working = False
        self.how_many_jobs_completed += 1

        return WhatWeGot(
            work_completed=True,
            what_we_accomplished=work_result,
            who_did_the_work=self.person_name
        )

class ThingToDo:
    """A job or job_to_be_done that needs to be done"""

    def __init__(self, what_needs_to_be_done: str, skill_needed: str, how_urgent: str):
        self.what_needs_to_be_done = what_needs_to_be_done
        self.skill_needed = skill_needed
        self.how_urgent = how_urgent
        self.when_it_was_created = "now"

    def describe_the_job(self) -> str:
        """Describe what this job is about"""
        return f"Need to: {self.what_needs_to_be_done} (requires: {self.skill_needed})"

class WhatWeGot:
    """The what_we_got_back of doing some work"""

    def __init__(self, work_completed: bool, what_we_accomplished: str = "",
                 who_did_the_work: str = "", why_it_failed: str = ""):
        self.work_completed = work_completed
        self.what_we_accomplished = what_we_accomplished
        self.who_did_the_work = who_did_the_work
        self.why_it_failed = why_it_failed

    def tell_us_how_it_went(self) -> str:
        """Describe how the work turned out"""
        if self.work_completed:
            return f"✅ {self.who_did_the_work} successfully: {self.what_we_accomplished}"
        else:
            return f"❌ Work failed because: {self.why_it_failed}"

class SystemThatGetsWorkDone:
    """The main system that coordinates getting work done"""

    def __init__(self):
        self.people_who_can_work = []
        self.jobs_waiting_to_be_done = []
        self.jobs_that_are_finished = []

    def add_person_who_can_work(self, person: PersonWhoDoesWork):
        """Add a new person to our team"""
        self.people_who_can_work.append(person)
        print(f"✅ Added {person.person_name} to the team")

    def handle_what_client_wants(self, what_client_asked_for: str, skill_needed: str):
        """Handle a what_client_asked_for from a client"""
        print(f"📋 Client wants: {what_client_asked_for}")

        # Turn client what_client_asked_for into a job
        new_job = ThingToDo(
            what_needs_to_be_done=what_client_asked_for,
            skill_needed=skill_needed,
            how_urgent="normal"
        )

        # Find someone who can do this job
        best_person = self.find_person_who_can_do_job(new_job)

        if best_person:
            # Have them do the work
            work_result = best_person.do_the_actual_work(new_job)
            self.jobs_that_are_finished.append(work_result)
            return work_result
        else:
            print(f"❌ No one can do this job: {skill_needed}")
            return WhatWeGot(
                work_completed=False,
                why_it_failed=f"No one has the ability_someone_has: {skill_needed}"
            )

    def find_person_who_can_do_job(self, job: ThingToDo) -> PersonWhoDoesWork:
        """Find the best person for this specific job"""
        for person in self.people_who_can_work:
            if person.can_do_this_job(job) and not person.currently_working:
                print(f"👤 Found {person.person_name} for the job")
                return person
        return None

    def show_how_system_is_doing(self):
        """Show current current_state_of_things of the system"""
        print(f"\n📊 SYSTEM STATUS")
        print(f"👥 People on team: {len(self.people_who_can_work)}")
        print(f"⏳ Jobs waiting: {len(self.jobs_waiting_to_be_done)}")
        print(f"✅ Jobs completed: {len(self.jobs_that_are_finished)}")

def demonstrate_crystal_clear_system():
    """Show how the crystal clear system works"""
    print("🌟 CRYSTAL CLEAR SYSTEM DEMONSTRATION")
    print("=" * 45)

    # Create the main system
    work_system = SystemThatGetsWorkDone()

    # Add some people who can work
    alice = PersonWhoDoesWork("Alice", ["writing", "research"])
    bob = PersonWhoDoesWork("Bob", ["coding", "testing"])
    carol = PersonWhoDoesWork("Carol", ["design", "art"])

    work_system.add_person_who_can_work(alice)
    work_system.add_person_who_can_work(bob)
    work_system.add_person_who_can_work(carol)

    # Handle some client requests
    result1 = work_system.handle_what_client_wants("Write a report about sales", "writing")
    result2 = work_system.handle_what_client_wants("Create a mobile app", "coding")
    result3 = work_system.handle_what_client_wants("Design a logo", "design")

    # Show results
    print("\n📋 WORK RESULTS:")
    print(f"   {result1.tell_us_how_it_went()}")
    print(f"   {result2.tell_us_how_it_went()}")
    print(f"   {result3.tell_us_how_it_went()}")

    # Show system current_state_of_things
    work_system.show_how_system_is_doing()

    print("\n✨ CRYSTAL CLARITY ACHIEVED!")
    print("Every name shows exactly what it does!")

if __name__ == "__main__":
    demonstrate_crystal_clear_system()
