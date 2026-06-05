import { Component, computed, Signal, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { college_info, brandeis_info, wpi_info, wpi_info2 } from './prepackaged_items';

const API_URL = "127.0.0.1:8000" // Doesn't work
const API_URL2 = "http://localhost:8000"

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
  standalone: true,
})
export class App {
  // Pre-packaged college:
  have_advanced_features = true
  def_college_info = wpi_info2

  // Basic functions
  college = signal<string>(this.def_college_info.name)
  essay = signal<string>('')
  essays = signal<string[]>([])
  has_essays: Signal<boolean> = computed(() => this.essays().length > 0)

  // Advanced Features Functions
  advanced_on = signal<boolean>(false)
  major = this.have_advanced_features ? this.def_college_info.major : ""
  clubs_proj = this.have_advanced_features ? this.def_college_info.clubs_proj : ""
  why_interested = this.have_advanced_features ? this.def_college_info.why_interested : ""
  misc_hobbies_interests = this.have_advanced_features ? this.def_college_info.misc_hobbies_interests : ""

  // Modal Functions
  show_all_essays = signal<boolean>(false)
  current_essay = 0
  total_essays: Signal<number> = computed(() => this.essays().length)

  // Function to generate new essay for specific college
  async run(): Promise<any | undefined> {
    try {
      this.essay.set("Generating Essay...")
      
      const add_info = "Additional Info: Aspiring Major(s): " + this.major +
        " Clubs and Projects: " + this.clubs_proj +
        " What interests me about this school(clubs, programs, etc.): " + this.why_interested +
        " Other relevant hobbies/interests: " + this.misc_hobbies_interests

      console.log(API_URL2)
      console.log(add_info)
      const url = `${API_URL2}/create_essay/${this.college()}`
      const message_body: RequestInit | undefined = {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer GEMINI_API_KEY'
        },
        body: JSON.stringify({"add_info": add_info})
      }

      const response = await fetch(new Request(url, message_body))

      if (!response.ok) {
        this.essay.set("Error Generating Response")
        throw new Error(`HTTP error! Status ${response.status}`)
      }

      var raw_text = await response.text()
      raw_text = raw_text.slice(1)
      raw_text = raw_text.slice(0, -1)
      var new_text = raw_text.replace(/\\n/g, "\n")
      new_text = new_text.replace(/\\"/g, '"')

      this.essay.set(new_text)
      this.essays.update(current_essays => [...current_essays, this.essay()])
      console.log(this.total_essays())
      console.log(this.has_essays())
    } catch (error) {
      this.essay.set("Error Fetching")
      console.error("Fetch error: ", error)
    }
  }
}