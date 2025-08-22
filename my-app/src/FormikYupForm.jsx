import React, { useEffect, useMemo, useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import "./FormikYupForm.css";

const STORAGE_KEY = "crud_users_v1";

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveToStorage(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function getValidationSchema(items, editingId) {
  return Yup.object({
    name: Yup.string()
      .required("Name is required")
      .min(2, "At least 2 characters"),
    email: Yup.string()
      .required("Email is required")
      .email("Invalid email")
      .test("unique", "Email already exists", function (value) {
        if (!value) return true;
        return !items.some((u) => u.email === value && u.id !== editingId);
      }),
    role: Yup.string().required("Role is required"),
  });
}

export default function FormikCrud() {
  const [items, setItems] = useState(() => loadFromStorage());
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    saveToStorage(items);
  }, [items]);

  const current = useMemo(() => {
    if (!editingId) return { id: "", name: "", email: "", role: "" };
    return (
      items.find((i) => i.id === editingId) || {
        id: "",
        name: "",
        email: "",
        role: "",
      }
    );
  }, [editingId, items]);

  const validationSchema = useMemo(
    () => getValidationSchema(items, editingId),
    [items, editingId]
  );

  function handleSubmit(values, { resetForm }) {
    if (editingId) {
      setItems((prev) =>
        prev.map((it) => (it.id === editingId ? { ...values } : it))
      );
      setEditingId(null);
    } else {
      setItems((prev) => [{ id: uid(), ...values }, ...prev]);
    }
    resetForm();
  }

  function remove(id) {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  return (
    <div className="container">
      <h1>Formik</h1>

      <Formik
        key={editingId || "create"}
        initialValues={current}
        enableReinitialize
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ resetForm }) => (
          <Form className="form">
            <div className="field">
              <label>Name</label>
              <Field name="name" />
              <ErrorMessage name="name" component="div" className="error" />
            </div>

            <div className="field">
              <label>Email</label>
              <Field name="email" type="email" />
              <ErrorMessage name="email" component="div" className="error" />
            </div>

            <div className="field">
              <label>Role</label>
              <Field as="select" name="role">
                <option value="">Select a role</option>
                <option value="Developer">Developer</option>
                <option value="Designer">Designer</option>
                <option value="PM">Project Manager</option>
                <option value="QA">QA</option>
              </Field>
              <ErrorMessage name="role" component="div" className="error" />
            </div>

            <div className="buttons">
              <button type="submit">{editingId ? "Update" : "Add"}</button>
              {editingId ? (
                <button type="button" onClick={() => setEditingId(null)}>
                  Cancel
                </button>
              ) : (
                <button type="button" onClick={() => resetForm()}>
                  Reset
                </button>
              )}
            </div>
          </Form>
        )}
      </Formik>

      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr>
              <td colSpan={4}>No users yet</td>
            </tr>
          ) : (
            items.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>
                  <button onClick={() => setEditingId(u.id)}>Edit</button>
                  <button onClick={() => remove(u.id)}>Delete</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
