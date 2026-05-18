import { useState, useRef, useEffect } from 'react';
import { Check, Edit2, Trash2, Plus, X } from 'lucide-react';
import './TodoList.css';

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  isWorkout?: boolean;
}

interface TodoListProps {
  todos: Todo[];
  onToggle: (id: string) => void;
  onEdit: (id: string, newText: string) => void;
  onAdd: (text: string) => void;
  onDelete: (id: string) => void;
}

export default function TodoList({ todos, onToggle, onEdit, onAdd, onDelete }: TodoListProps) {
  const [newTaskText, setNewTaskText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingId && editInputRef.current) {
      editInputRef.current.focus();
    }
  }, [editingId]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTaskText.trim()) {
      onAdd(newTaskText.trim());
      setNewTaskText('');
    }
  };

  const startEditing = (todo: Todo) => {
    setEditingId(todo.id);
    setEditValue(todo.text);
  };

  const handleEditSave = () => {
    if (editingId && editValue.trim()) {
      onEdit(editingId, editValue.trim());
    }
    setEditingId(null);
  };

  const handleEditKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleEditSave();
    if (e.key === 'Escape') setEditingId(null);
  };

  return (
    <div className="todo-widget">
      <form className="todo-widget__add-form" onSubmit={handleAddSubmit}>
        <input
          type="text"
          placeholder="Adicionar nova tarefa..."
          value={newTaskText}
          onChange={(e) => setNewTaskText(e.target.value)}
          className="todo-widget__add-input"
        />
        <button type="submit" className="todo-widget__add-btn" disabled={!newTaskText.trim()}>
          <Plus size={18} />
        </button>
      </form>

      <ul className="todo-widget__list">
        {todos.map(todo => (
          <li key={todo.id} className={`todo-item ${todo.completed ? 'todo-item--completed' : ''} ${todo.isWorkout ? 'todo-item--workout' : ''}`}>
            <button 
              className={`todo-item__checkbox ${todo.completed ? 'todo-item__checkbox--checked' : ''}`}
              onClick={() => onToggle(todo.id)}
            >
              {todo.completed && <Check size={14} />}
            </button>

            {editingId === todo.id ? (
              <div className="todo-item__edit-mode">
                <input
                  ref={editInputRef}
                  type="text"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onBlur={handleEditSave}
                  onKeyDown={handleEditKeyDown}
                  className="todo-item__edit-input"
                />
              </div>
            ) : (
              <span 
                className="todo-item__text" 
                onClick={() => onToggle(todo.id)}
              >
                {todo.text}
                {todo.isWorkout && <span className="todo-item__tag">Treino</span>}
              </span>
            )}

            <div className="todo-item__actions">
              {editingId === todo.id ? (
                <button className="todo-item__btn" onClick={() => setEditingId(null)}>
                  <X size={14} />
                </button>
              ) : (
                <button className="todo-item__btn" onClick={() => startEditing(todo)}>
                  <Edit2 size={14} />
                </button>
              )}
              <button 
                className="todo-item__btn todo-item__btn--delete" 
                onClick={() => onDelete(todo.id)}
                disabled={todo.isWorkout} // Evita deletar a task sincronizada do treino
                title={todo.isWorkout ? "Não é possível deletar a tarefa de treino sincronizada" : "Deletar tarefa"}
              >
                <Trash2 size={14} />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
