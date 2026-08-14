package main

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
)

var tasks = []Task{}
var nextID = 1

func getTasks(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(tasks)
}

func createTask(w http.ResponseWriter, r *http.Request) {
	var task Task

	err := json.NewDecoder(r.Body).Decode(&task)
	if err != nil {
		http.Error(w, "Dados inválidos", http.StatusBadRequest)
		return
	}

	if strings.TrimSpace(task.Title) == "" {
		http.Error(w, "O título é obrigatório", http.StatusBadRequest)
		return
	}

	if task.Status != "todo" &&
		task.Status != "in_progress" &&
		task.Status != "done" {
		http.Error(w, "Status inválido", http.StatusBadRequest)
		return
	}

	task.ID = nextID
	nextID++

	tasks = append(tasks, task)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(task)
}

func updateTask(w http.ResponseWriter, r *http.Request) {
	idString := strings.TrimPrefix(r.URL.Path, "/tasks/")
	id, err := strconv.Atoi(idString)

	if err != nil {
		http.Error(w, "ID inválido", http.StatusBadRequest)
		return
	}

	var updatedTask Task

	err = json.NewDecoder(r.Body).Decode(&updatedTask)
	if err != nil {
		http.Error(w, "Dados inválidos", http.StatusBadRequest)
		return
	}

	if strings.TrimSpace(updatedTask.Title) == "" {
		http.Error(w, "O título é obrigatório", http.StatusBadRequest)
		return
	}

	if updatedTask.Status != "todo" &&
		updatedTask.Status != "in_progress" &&
		updatedTask.Status != "done" {
		http.Error(w, "Status inválido", http.StatusBadRequest)
		return
	}

	for i := range tasks {
		if tasks[i].ID == id {
			updatedTask.ID = id
			tasks[i] = updatedTask

			w.Header().Set("Content-Type", "application/json")
			json.NewEncoder(w).Encode(updatedTask)
			return
		}
	}

	http.Error(w, "Tarefa não encontrada", http.StatusNotFound)
}

func deleteTask(w http.ResponseWriter, r *http.Request) {
	idString := strings.TrimPrefix(r.URL.Path, "/tasks/")
	id, err := strconv.Atoi(idString)

	if err != nil {
		http.Error(w, "ID inválido", http.StatusBadRequest)
		return
	}

	for i := range tasks {
		if tasks[i].ID == id {
			tasks = append(tasks[:i], tasks[i+1:]...)

			w.WriteHeader(http.StatusNoContent)
			return
		}
	}

	http.Error(w, "Tarefa não encontrada", http.StatusNotFound)
}
