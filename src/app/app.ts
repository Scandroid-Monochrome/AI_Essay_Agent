import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';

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
  college = signal<string>('Brandeis')
  essay = signal<string>('')

  async run(): Promise<any | undefined> {
    try {
    this.essay.set("Generating Essay...")

      console.log(API_URL2)
      const response = await fetch(`${API_URL2}/college_essay/${this.college}`, {
        method: 'GET', 
        headers: {
          'Content-Type': 'text',
          'Authorization': 'Bearer GEMINI_API_KEY'
        }
      })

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
    } catch (error) {
      this.essay.set("Error Fetching")
      console.error("Fetch error: ", error)
    }
  }
}