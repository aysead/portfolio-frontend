/* eslint-disable */
/// <reference types="cypress" />
import { } from 'cypress';
describe('Portfolio Frontend E2E Tests', () => {
  beforeEach(() => {
    cy.intercept('GET', '**/api/notes', {
      statusCode: 200,
      body: [
        { _id: '1', question: 'Test?', description: 'Test Desc', category: 'React', color: '#000' },
        { _id: '2', question: 'Cypress?', description: 'Works!', category: 'Test', color: '#fff' }
      ]
    }).as('getNotes');

    cy.visit('http://localhost:5173');
  });

  it('Main page must load successfully', () => {
    cy.contains('Ayse Asena Dagci').should('be.visible');
    cy.contains("Ask whatever you're curious about.").should('be.visible');
  });

  it('TR/EN must work properly', () => {
    cy.contains('button', 'Türkçe').click();
    cy.contains('Merak ettiklerinizi yazabilirsiniz.').should('be.visible');
  });

  it('Questions get an answer', () => {
    cy.intercept('POST', '**/api/chat', { reply: 'Mocked answer', sources: ['Deneyim / Experience'] });
    cy.contains('button', 'What is Ayse doing now?').click();
    cy.contains('Mocked answer').should('be.visible');
  });

  it('Notes routing should work', () => {
    cy.wait('@getNotes');
    cy.contains('a', 'Notes').click();
    cy.url().should('include', '/notes');
    cy.contains('Test?').should('be.visible');
  });

  it('The cat opens the 3D world', () => {
    cy.contains('a', 'Click the cat').click();
    cy.url().should('include', '/dunya');
    cy.contains('Back to the site').should('be.visible');
  });
});
