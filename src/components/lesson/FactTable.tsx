/** Names on the left, what they mean on the right. */
export default function FactTable({ rows }: { rows: readonly (readonly [name: string, text: string])[] }) {
  return (
    <table>
      <tbody>
        {rows.map(([name, text]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            <td>{text}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
